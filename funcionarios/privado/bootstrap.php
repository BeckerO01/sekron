<?php
/* Núcleo da área do funcionário: configuração, banco, sessão e utilidades. */
declare(strict_types=1);

// Produção: erro nunca aparece na tela (vai só para o log do servidor)
ini_set('display_errors', '0');
ini_set('display_startup_errors', '0');
ini_set('log_errors', '1');
ini_set('expose_php', '0');
error_reporting(E_ALL);
header_remove('X-Powered-By');

const AREAS = [
    'geral'         => 'Geral',
    'portaria'      => 'Portaria',
    'vigilancia'    => 'Vigilância',
    'limpeza'       => 'Limpeza',
    'monitoramento' => 'Monitoramento',
];
const MAX_TENTATIVAS = 10;     // erros permitidos dentro da janela
const JANELA_MIN = 10;         // janela de 10 minutos
const BLOQUEIO_MIN = 10;       // 1º bloqueio: 10 min; depois 20, 40, 80... (máx. 24 h)
const DIAS_SENHA_PROVISORIA = 7; // senha provisória (CPF) vence em 7 dias

function config(): array
{
    static $c = null;
    if ($c === null) {
        $arq = __DIR__ . '/config.php';
        if (!is_file($arq)) {
            responder(['erro' => 'Sistema ainda não configurado (falta privado/config.php).'], 503);
        }
        $c = require $arq;
        // Dados do SMTP (opcional) num arquivo separado, também fora do GitHub
        if (is_file(__DIR__ . '/smtp.php')) $c['smtp'] = require __DIR__ . '/smtp.php';
    }
    return $c;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) return $pdo;
    $c = config()['db'];
    $opts = [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false];
    if (($c['driver'] ?? 'mysql') === 'sqlite') {
        $pdo = new PDO('sqlite:' . $c['arquivo'], null, null, $opts);
        $pdo->exec('PRAGMA foreign_keys = ON');
    } else {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $c['host'], $c['porta'] ?? 3306, $c['nome']);
        $pdo = new PDO($dsn, $c['usuario'], $c['senha'], $opts);
    }
    instalar($pdo);
    return $pdo;
}

function eh_sqlite(): bool { return (config()['db']['driver'] ?? 'mysql') === 'sqlite'; }
function agora(): string { return date('Y-m-d H:i:s'); }

/* Cria as tabelas na primeira vez (o mesmo que privado/schema.sql) e o administrador. */
function instalar(PDO $pdo): void
{
    try { $pdo->query('SELECT 1 FROM config LIMIT 1'); migrar($pdo); return; } catch (PDOException $e) { /* ainda não instalado */ }

    $sql = adaptar_sql(file_get_contents(__DIR__ . '/schema.sql'));
    foreach (array_filter(array_map('trim', explode(';', preg_replace('/^--.*$/m', '', $sql)))) as $stmt) {
        $pdo->exec($stmt);
    }

    $ins = $pdo->prepare('INSERT INTO tutoriais (area, ordem, titulo, resumo, youtube, minutos, texto, ativo) VALUES (?,?,?,?,?,?,?,1)');
    foreach (require __DIR__ . '/tutoriais-iniciais.php' as $t) {
        $ins->execute([$t['area'], $t['ordem'], $t['titulo'], $t['resumo'], '', $t['minutos'], $t['texto']]);
    }
    $pdo->prepare('INSERT INTO config (chave, valor) VALUES (?, ?), (?, ?)')->execute(['email', '', 'telefone', '']);

    $cpf = so_digitos((string)(config()['admin_cpf'] ?? ''));
    if (cpf_valido($cpf)) {
        $pdo->prepare('INSERT INTO usuarios (cpf, nome, area, senha_hash, trocar_senha, admin, dono, ativo, criado_em) VALUES (?,?,?,?,1,1,1,1,?)')
            ->execute([$cpf, config()['admin_nome'] ?? 'Administrador', 'geral', password_hash($cpf, PASSWORD_DEFAULT), agora()]);
    }
}

function adaptar_sql(string $sql): string
{
    if (!eh_sqlite()) return $sql;
    $sql = preg_replace('/INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY/', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
    $sql = preg_replace('/,\s*INDEX \w+ \([^)]*\)/', '', $sql);
    $sql = preg_replace('/\) ENGINE=InnoDB[^;]*;/', ');', $sql);
    return str_replace(['INT UNSIGNED', 'TINYINT(1)', 'MEDIUMTEXT'], ['INTEGER', 'INTEGER', 'TEXT'], $sql);
}

/* Atualiza bancos criados por versões anteriores e garante que o dono
   (CPF do config.php) é sempre o administrador 00. */
function migrar(PDO $pdo): void
{
    try { $pdo->query('SELECT dono, email, telefone FROM usuarios LIMIT 1'); }
    catch (PDOException $e) {
        foreach (["email VARCHAR(160) NOT NULL DEFAULT ''", "telefone VARCHAR(20) NOT NULL DEFAULT ''", 'dono TINYINT(1) NOT NULL DEFAULT 0'] as $col) {
            try { $pdo->exec("ALTER TABLE usuarios ADD COLUMN $col"); } catch (PDOException $e2) { /* já existe */ }
        }
    }
    try { $pdo->query('SELECT provisoria_ate FROM usuarios LIMIT 1'); }
    catch (PDOException $e) { try { $pdo->exec('ALTER TABLE usuarios ADD COLUMN provisoria_ate DATETIME NULL'); } catch (PDOException $e2) {} }
    try { $pdo->query('SELECT 1 FROM limites LIMIT 1'); }
    catch (PDOException $e) {
        $sql = file_get_contents(__DIR__ . '/schema.sql');
        foreach (['limites', 'acessos', 'alertas'] as $t) {
            if (preg_match('/CREATE TABLE IF NOT EXISTS ' . $t . ' \(.*?\)[^;]*;/s', $sql, $m)) $pdo->exec(adaptar_sql($m[0]));
        }
    }
    try { $pdo->query('SELECT email_confirmado FROM usuarios LIMIT 1'); }
    catch (PDOException $e) { try { $pdo->exec('ALTER TABLE usuarios ADD COLUMN email_confirmado TINYINT(1) NOT NULL DEFAULT 0'); } catch (PDOException $e2) {} }
    try { $pdo->query('SELECT 1 FROM confirmacoes_email LIMIT 1'); }
    catch (PDOException $e) {
        if (preg_match('/CREATE TABLE IF NOT EXISTS confirmacoes_email \(.*?\)[^;]*;/s', file_get_contents(__DIR__ . '/schema.sql'), $m)) $pdo->exec(adaptar_sql($m[0]));
    }
    $cpf = so_digitos((string)(config()['admin_cpf'] ?? ''));
    $pdo->prepare('UPDATE usuarios SET dono = CASE WHEN cpf = ? THEN 1 ELSE 0 END')->execute([$cpf]);
    $pdo->prepare('UPDATE usuarios SET admin = 1, ativo = 1 WHERE dono = 1')->execute();
}

/* ---------- Utilidades ---------- */
function so_digitos(string $s): string { return preg_replace('/\D/', '', $s); }

function cpf_valido(string $c): bool
{
    $c = so_digitos($c);
    if (strlen($c) !== 11 || preg_match('/^(\d)\1{10}$/', $c)) return false;
    for ($t = 9; $t < 11; $t++) {
        $s = 0;
        for ($i = 0; $i < $t; $i++) $s += (int)$c[$i] * ($t + 1 - $i);
        if ((int)$c[$t] !== ((10 * $s) % 11) % 10) return false;
    }
    return true;
}

function senha_ok(string $nova, string $cpf): ?string
{
    if (strlen($nova) < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
    if (strlen($nova) > 72) return 'A senha pode ter no máximo 72 caracteres.';
    if (!preg_match('/[a-z]/i', $nova) || !preg_match('/\d/', $nova)) return 'Use letras e números na senha.';
    if (strpos(so_digitos($nova), $cpf) !== false) return 'A senha não pode ter o seu CPF.';
    return null;
}

function youtube_id(string $s): string
{
    $s = trim($s);
    if (preg_match('~(?:youtu\.be/|v=|/embed/|/shorts/|/live/)([\w-]{11})~', $s, $m)) return $m[1];
    return preg_match('/^[\w-]{11}$/', $s) ? $s : '';
}

function cfg(string $chave): string
{
    $st = db()->prepare('SELECT valor FROM config WHERE chave = ?');
    $st->execute([$chave]);
    return (string)($st->fetchColumn() ?: '');
}

function responder(array $dados, int $status = 200): void
{
    if (session_status() === PHP_SESSION_ACTIVE && !isset($dados['csrf'])) $dados['csrf'] = $_SESSION['csrf'];
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    cabecalhos_seguranca();
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------- Sessão ---------- */
function iniciar_sessao(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) return;
    $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name('sekron_func');
    session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
    ini_set('session.use_strict_mode', '1');
    session_start();
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
    // Sessão expira: 2 h sem uso (30 min para admin), no máximo 12 h no total,
    // e cai se o navegador mudar no meio (cookie roubado).
    if (!empty($_SESSION['uid'])) {
        $ocioso = !empty($_SESSION['admin']) ? 30 * 60 : 2 * 3600;
        if (time() - ($_SESSION['visto'] ?? 0) > $ocioso || time() - ($_SESSION['inicio'] ?? 0) > 12 * 3600
            || !hash_equals($_SESSION['ua'] ?? '', hash('sha256', (string)($_SERVER['HTTP_USER_AGENT'] ?? '')))) {
            $_SESSION = ['csrf' => bin2hex(random_bytes(32))];
            session_regenerate_id(true);
        }
    }
    $_SESSION['visto'] = time();
}

function usuario_atual(): ?array
{
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT id, cpf, nome, area, email, email_confirmado, telefone, trocar_senha, admin, dono FROM usuarios WHERE id = ? AND ativo = 1');
    $st->execute([$_SESSION['uid']]);
    $u = $st->fetch();
    if (!$u) { $_SESSION = ['csrf' => $_SESSION['csrf']]; return null; }
    $u['admin'] = (bool)$u['admin'];
    $u['dono'] = (bool)$u['dono'];
    $u['trocar_senha'] = (bool)$u['trocar_senha'];
    return $u;
}

/* ---------- Segurança ---------- */
function cabecalhos_seguranca(): void
{
    if (headers_sent()) return;
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: no-referrer');
    header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
    header('Cross-Origin-Resource-Policy: same-origin');
}

function ip(): string
{
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'), 0, 45);
}

function navegador(): string
{
    return mb_substr(preg_replace('/[\x00-\x1F\x7F]/', '', (string)($_SERVER['HTTP_USER_AGENT'] ?? '')), 0, 255);
}

/* Texto vindo de formulário: tira tags HTML, comentários <!-- --> e caracteres invisíveis, e corta no tamanho. */
function texto_limpo($v, int $max, bool $multilinha = false): string
{
    $v = is_scalar($v) ? (string)$v : '';
    if (!mb_check_encoding($v, 'UTF-8')) $v = mb_convert_encoding($v, 'UTF-8', 'UTF-8');
    $v = preg_replace('/<!--.*?(-->|$)/s', '', $v);
    $v = strip_tags($v);
    $v = preg_replace($multilinha ? '/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u' : '/[\x00-\x1F\x7F]/u', '', $v);
    return mb_substr(trim($v), 0, $max);
}

/* Origem do pedido: só o próprio site (bloqueia CORS e pedido forçado de outro site). */
function origem_permitida(): bool
{
    $site = mb_strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    $extras = array_map('mb_strtolower', config()['dominios'] ?? []);
    $orig = (string)($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($orig !== '') {
        $h = mb_strtolower((string)parse_url($orig, PHP_URL_HOST) . (parse_url($orig, PHP_URL_PORT) ? ':' . parse_url($orig, PHP_URL_PORT) : ''));
        if ($h !== $site && !in_array($h, $extras, true)) return false;
    }
    $sfs = (string)($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '');
    return !in_array($sfs, ['cross-site'], true);
}

/* ----- Limite de tentativas: 10 a cada 10 min; cada bloqueio dobra (10, 20, 40... até 24 h) ----- */
function limite_bloqueado(string $chave): int
{
    $st = db()->prepare('SELECT bloqueado_ate FROM limites WHERE chave = ?');
    $st->execute([$chave]);
    $ate = $st->fetchColumn();
    $resta = $ate ? strtotime((string)$ate) - time() : 0;
    return $resta > 0 ? (int)ceil($resta / 60) : 0;
}

/* Registra uma falha. Devolve os minutos de bloqueio se bloqueou agora, senão 0. */
function limite_falha(string $chave): int
{
    $st = db()->prepare('SELECT * FROM limites WHERE chave = ?');
    $st->execute([$chave]);
    $l = $st->fetch() ?: null;
    $agora = time();
    if (!$l) {
        db()->prepare('INSERT INTO limites (chave, falhas, inicio, nivel, bloqueado_ate, atualizado) VALUES (?,1,?,0,NULL,?)')
            ->execute([$chave, agora(), agora()]);
        return 0;
    }
    $nivel = (int)$l['nivel'];
    if ($agora - strtotime((string)$l['atualizado']) > 24 * 3600) $nivel = 0; // 24 h sem problema: zera o castigo
    $falhas = $agora - strtotime((string)$l['inicio']) > JANELA_MIN * 60 ? 1 : (int)$l['falhas'] + 1;
    $inicio = $falhas === 1 ? agora() : $l['inicio'];
    $min = 0; $ate = null;
    if ($falhas >= MAX_TENTATIVAS) {
        $nivel++;
        $min = min(BLOQUEIO_MIN * (2 ** ($nivel - 1)), 24 * 60);
        $ate = date('Y-m-d H:i:s', $agora + $min * 60);
        $falhas = 0; $inicio = agora();
    }
    db()->prepare('UPDATE limites SET falhas = ?, inicio = ?, nivel = ?, bloqueado_ate = COALESCE(?, bloqueado_ate), atualizado = ? WHERE chave = ?')
        ->execute([$falhas, $inicio, $nivel, $ate, agora(), $chave]);
    return $min;
}

function limite_zerar(string $chave, bool $tudo = false): void
{
    db()->prepare($tudo ? 'DELETE FROM limites WHERE chave = ?' : 'UPDATE limites SET falhas = 0 WHERE chave = ?')->execute([$chave]);
}

/* ----- Registro de acessos e aviso de login estranho ----- */
function registrar_acesso(?int $uid, string $cpf, string $resultado, string $motivo = ''): void
{
    db()->prepare('INSERT INTO acessos (usuario_id, cpf, ip, navegador, resultado, suspeito, motivo, criado_em) VALUES (?,?,?,?,?,?,?,?)')
        ->execute([$uid, substr($cpf, 0, 11), ip(), navegador(), $resultado, $motivo !== '' ? 1 : 0, mb_substr($motivo, 0, 255), agora()]);
    // guarda só os últimos 90 dias
    if (random_int(1, 50) === 1) db()->prepare('DELETE FROM acessos WHERE criado_em < ?')->execute([date('Y-m-d H:i:s', time() - 90 * 86400)]);
}

/* Login certo vindo de um aparelho/rede que essa pessoa nunca usou? */
function aparelho_novo(int $uid): bool
{
    $st = db()->prepare("SELECT COUNT(*) AS total, SUM(CASE WHEN ip = ? OR navegador = ? THEN 1 ELSE 0 END) AS iguais FROM acessos WHERE usuario_id = ? AND resultado = 'ok'");
    $st->execute([ip(), navegador(), $uid]);
    $r = $st->fetch();
    return (int)$r['total'] > 0 && (int)$r['iguais'] === 0;
}

/* Manda e-mail de alerta para o administrador 00 (no máx. 1 por assunto a cada 10 min). */
function alertar_dono(string $assunto, string $detalhe, string $chave): void
{
    $st = db()->prepare('SELECT enviado_em FROM alertas WHERE chave = ?');
    $st->execute([$chave]);
    $ult = $st->fetchColumn();
    if ($ult && time() - strtotime((string)$ult) < 600) return;
    $email = (string)db()->query('SELECT email FROM usuarios WHERE dono = 1 LIMIT 1')->fetchColumn();
    if (eh_sqlite()) {
        $sql = 'INSERT OR REPLACE INTO alertas (chave, enviado_em) VALUES (?, ?)';
    } else {
        $sql = 'REPLACE INTO alertas (chave, enviado_em) VALUES (?, ?)';
    }
    db()->prepare($sql)->execute([mb_substr($chave, 0, 120), agora()]);
    if ($email === '' || !function_exists('enviar_email_alerta')) { error_log("[area-funcionario] ALERTA: $assunto | $detalhe"); return; }
    enviar_email_alerta($email, $assunto, $detalhe);
}

/* ----- Uploads (para quando houver envio de arquivo): lista branca + tamanho ----- */
const UPLOAD_PERMITIDOS = ['pdf' => 'application/pdf', 'jpg' => 'image/jpeg', 'jpeg' => 'image/jpeg', 'png' => 'image/png', 'webp' => 'image/webp'];
const UPLOAD_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

/* Devolve o caminho salvo (nome aleatório, fora da pasta pública) ou a mensagem de erro. */
function validar_upload(array $f, string $destino): array
{
    if (($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK || !is_uploaded_file($f['tmp_name'] ?? '')) return ['erro' => 'Falha no envio do arquivo.'];
    if ($f['size'] > UPLOAD_MAX_BYTES) return ['erro' => 'Arquivo maior que 5 MB.'];
    $ext = strtolower(pathinfo((string)$f['name'], PATHINFO_EXTENSION));
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    if (!isset(UPLOAD_PERMITIDOS[$ext]) || UPLOAD_PERMITIDOS[$ext] !== $mime) return ['erro' => 'Tipo de arquivo não permitido. Use PDF, JPG, PNG ou WEBP.'];
    $nome = bin2hex(random_bytes(16)) . '.' . $ext;
    if (!move_uploaded_file($f['tmp_name'], rtrim($destino, '/') . '/' . $nome)) return ['erro' => 'Não foi possível salvar o arquivo.'];
    return ['arquivo' => $nome];
}
