<?php
/* Núcleo da área do funcionário: configuração, banco, sessão e utilidades. */
declare(strict_types=1);

const AREAS = [
    'geral'         => 'Geral',
    'portaria'      => 'Portaria',
    'vigilancia'    => 'Vigilância',
    'limpeza'       => 'Limpeza',
    'monitoramento' => 'Monitoramento',
];
const MAX_TENTATIVAS = 5;      // erros seguidos antes de bloquear
const MINUTOS_BLOQUEIO = 15;

function config(): array
{
    static $c = null;
    if ($c === null) {
        $arq = __DIR__ . '/config.php';
        if (!is_file($arq)) {
            responder(['erro' => 'Sistema ainda não configurado (falta privado/config.php).'], 503);
        }
        $c = require $arq;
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

    $sql = file_get_contents(__DIR__ . '/schema.sql');
    if (eh_sqlite()) {
        $sql = preg_replace('/INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY/', 'INTEGER PRIMARY KEY AUTOINCREMENT', $sql);
        $sql = preg_replace('/\) ENGINE=InnoDB[^;]*;/', ');', $sql);
        $sql = str_replace(['INT UNSIGNED', 'TINYINT(1)', 'MEDIUMTEXT'], ['INTEGER', 'INTEGER', 'TEXT'], $sql);
    }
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
    // Sessão expira após 8 horas sem uso
    if (!empty($_SESSION['uid']) && time() - ($_SESSION['visto'] ?? 0) > 8 * 3600) {
        $_SESSION = ['csrf' => bin2hex(random_bytes(32))];
    }
    $_SESSION['visto'] = time();
}

function usuario_atual(): ?array
{
    if (empty($_SESSION['uid'])) return null;
    $st = db()->prepare('SELECT id, cpf, nome, area, email, telefone, trocar_senha, admin, dono FROM usuarios WHERE id = ? AND ativo = 1');
    $st->execute([$_SESSION['uid']]);
    $u = $st->fetch();
    if (!$u) { $_SESSION = ['csrf' => $_SESSION['csrf']]; return null; }
    $u['admin'] = (bool)$u['admin'];
    $u['dono'] = (bool)$u['dono'];
    $u['trocar_senha'] = (bool)$u['trocar_senha'];
    return $u;
}
