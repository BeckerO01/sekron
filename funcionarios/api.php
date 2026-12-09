<?php
/* API da área do funcionário. Chamada pelo area.js e admin.js (JSON). */
declare(strict_types=1);
require __DIR__ . '/privado/bootstrap.php';
require __DIR__ . '/privado/mensagens.php';

header('X-Content-Type-Options: nosniff');
iniciar_sessao();

$acao = (string)($_GET['acao'] ?? '');
$post = $_SERVER['REQUEST_METHOD'] === 'POST';
$in = [];
if ($post) {
    if (!hash_equals($_SESSION['csrf'], (string)($_SERVER['HTTP_X_CSRF'] ?? ''))) {
        responder(['erro' => 'Sessão expirada. Recarregue a página.', 'csrf' => $_SESSION['csrf']], 419);
    }
    $in = json_decode((string)file_get_contents('php://input'), true) ?: [];
}

try {
    switch ($acao) {
        case 'sessao':      acao_sessao(); break;
        case 'login':       exigir_post($post); acao_login($in); break;
        case 'sair':        exigir_post($post); $_SESSION = ['csrf' => bin2hex(random_bytes(32))]; session_regenerate_id(true); responder(['ok' => true, 'csrf' => $_SESSION['csrf']]); break;
        case 'trocar_senha':exigir_post($post); acao_trocar_senha($in); break;
        case 'minha_conta': exigir_post($post); acao_minha_conta($in); break;
        case 'esqueci':     exigir_post($post); acao_esqueci($in); break;
        case 'redefinir':   exigir_post($post); acao_redefinir($in); break;
        case 'trilha':      acao_trilha(); break;
        case 'tutorial':    acao_tutorial(); break;
        case 'concluir':    exigir_post($post); acao_concluir($in); break;
        case 'reiniciar':   exigir_post($post); $u = exigir_admin(); db()->prepare('DELETE FROM progresso WHERE usuario_id = ?')->execute([$u['id']]); responder(['ok' => true]); break;
        // ----- administrador -----
        case 'admin':             acao_admin(); break;
        case 'salvar_usuario':    exigir_post($post); acao_salvar_usuario($in); break;
        case 'importar_usuarios': exigir_post($post); acao_importar($in); break;
        case 'resetar_senha':     exigir_post($post); acao_resetar_senha($in); break;
        case 'salvar_tutorial':   exigir_post($post); acao_salvar_tutorial($in); break;
        case 'excluir_tutorial':  exigir_post($post); exigir_admin(); db()->prepare('DELETE FROM tutoriais WHERE id = ?')->execute([(int)($in['id'] ?? 0)]); responder(['ok' => true]); break;
        case 'salvar_config':     exigir_post($post); acao_salvar_config($in); break;
        case 'teste_envio':       exigir_post($post); acao_teste_envio($in); break;
        case 'previa_email':      $eu = exigir_admin(); header('Content-Type: text/html; charset=utf-8'); echo email_codigo_html($eu['nome'], '482915', 15, '../assets/img/logo.png'); exit;
        default: responder(['erro' => 'Ação inválida.'], 404);
    }
} catch (PDOException $e) {
    error_log('[area-funcionario] ' . $e->getMessage());
    responder(['erro' => 'Erro no banco de dados. Tente de novo em instantes.'], 500);
}

/* ---------------------------------------------------------------- */

function exigir_post(bool $post): void { if (!$post) responder(['erro' => 'Use POST.'], 405); }

function exigir_login(bool $permitirTroca = false): array
{
    $u = usuario_atual();
    if (!$u) responder(['erro' => 'Faça login.', 'login' => true], 401);
    if ($u['trocar_senha'] && !$permitirTroca) responder(['erro' => 'Crie a sua senha primeiro.', 'trocar' => true], 403);
    return $u;
}

function exigir_admin(): array
{
    $u = exigir_login();
    if (!$u['admin']) responder(['erro' => 'Acesso só do administrador.'], 403);
    return $u;
}

function publico(array $u): array
{
    return ['nome' => $u['nome'], 'cpf' => $u['cpf'], 'email' => $u['email'], 'telefone' => $u['telefone'], 'area' => $u['area'], 'areaNome' => AREAS[$u['area']] ?? '', 'admin' => $u['admin'], 'dono' => $u['dono'], 'trocar' => $u['trocar_senha']];
}

function acao_sessao(): void
{
    $u = usuario_atual();
    responder(['csrf' => $_SESSION['csrf'], 'usuario' => $u ? publico($u) : null, 'telefone' => cfg('telefone')]);
}

function acao_login(array $in): void
{
    $cpf = so_digitos((string)($in['cpf'] ?? ''));
    $senha = (string)($in['senha'] ?? '');
    if (!cpf_valido($cpf)) responder(['erro' => 'Confira o CPF digitado.'], 422);
    if ($senha === '') responder(['erro' => 'Digite a sua senha.'], 422);

    $st = db()->prepare('SELECT * FROM usuarios WHERE cpf = ? AND ativo = 1');
    $st->execute([$cpf]);
    $u = $st->fetch();

    if (!$u) {
        password_verify($senha, '$2y$10$9np6/NkXWnij2c5gmTN4NekCWf3ck5HZGNZdu7ubUayQA78zoeIP.'); // mesmo tempo de resposta
        usleep(400000);
        responder(['erro' => 'CPF ou senha incorretos.'], 401);
    }
    if ($u['bloqueado_ate'] && strtotime($u['bloqueado_ate']) > time()) {
        $min = (int)ceil((strtotime($u['bloqueado_ate']) - time()) / 60);
        responder(['erro' => "Muitas tentativas erradas. Tente de novo em $min min."], 429);
    }
    if (!password_verify($senha, $u['senha_hash'])) {
        $t = (int)$u['tentativas'] + 1;
        if ($t >= MAX_TENTATIVAS) {
            db()->prepare('UPDATE usuarios SET tentativas = 0, bloqueado_ate = ? WHERE id = ?')->execute([date('Y-m-d H:i:s', time() + MINUTOS_BLOQUEIO * 60), $u['id']]);
            responder(['erro' => 'Muitas tentativas erradas. Acesso bloqueado por ' . MINUTOS_BLOQUEIO . ' min.'], 429);
        }
        db()->prepare('UPDATE usuarios SET tentativas = ? WHERE id = ?')->execute([$t, $u['id']]);
        usleep(400000);
        $resta = MAX_TENTATIVAS - $t;
        responder(['erro' => 'CPF ou senha incorretos.' . ($resta <= 2 ? " Restam $resta tentativa" . ($resta > 1 ? 's' : '') . '.' : '')], 401);
    }
    if (password_needs_rehash($u['senha_hash'], PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE usuarios SET senha_hash = ? WHERE id = ?')->execute([password_hash($senha, PASSWORD_DEFAULT), $u['id']]);
    }
    db()->prepare('UPDATE usuarios SET tentativas = 0, bloqueado_ate = NULL, ultimo_acesso = ? WHERE id = ?')->execute([agora(), $u['id']]);
    session_regenerate_id(true);
    $_SESSION['uid'] = (int)$u['id'];
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    responder(['ok' => true, 'csrf' => $_SESSION['csrf'], 'usuario' => publico(usuario_atual())]);
}

function acao_trocar_senha(array $in): void
{
    $u = exigir_login(true);
    $nova = (string)($in['nova'] ?? '');
    if (!$u['trocar_senha']) {
        $st = db()->prepare('SELECT senha_hash FROM usuarios WHERE id = ?');
        $st->execute([$u['id']]);
        if (!password_verify((string)($in['atual'] ?? ''), (string)$st->fetchColumn())) responder(['erro' => 'Senha atual incorreta.'], 422);
    }
    if ($e = senha_ok($nova, $u['cpf'])) responder(['erro' => $e], 422);
    db()->prepare('UPDATE usuarios SET senha_hash = ?, trocar_senha = 0 WHERE id = ?')->execute([password_hash($nova, PASSWORD_DEFAULT), $u['id']]);
    responder(['ok' => true]);
}

/* Esqueci a senha: quem tem e-mail cadastrado recebe um código nele;
   quem não tem é levado ao WhatsApp de suporte. */

function acao_esqueci(array $in): void
{
    $cpf = so_digitos((string)($in['cpf'] ?? ''));
    $st = db()->prepare('SELECT id, nome, email FROM usuarios WHERE cpf = ? AND ativo = 1');
    $st->execute([$cpf]);
    $u = $st->fetch();
    if (!$u || $u['email'] === '') responder(['tipo' => 'whatsapp', 'telefone' => cfg('telefone')]);

    $st = db()->prepare('SELECT COUNT(*) FROM redefinicoes WHERE usuario_id = ? AND expira_em > ?');
    $st->execute([$u['id'], date('Y-m-d H:i:s', time() + 14 * 60)]);
    if ((int)$st->fetchColumn() > 0) responder(['erro' => 'Um código acabou de ser enviado. Aguarde 1 minuto.'], 429);

    $codigo = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    db()->prepare('UPDATE redefinicoes SET usado = 1 WHERE usuario_id = ?')->execute([$u['id']]);
    db()->prepare('INSERT INTO redefinicoes (usuario_id, codigo_hash, expira_em) VALUES (?,?,?)')
        ->execute([$u['id'], password_hash($codigo, PASSWORD_DEFAULT), date('Y-m-d H:i:s', time() + 15 * 60)]);

    $enviou = enviar_email_codigo($u['email'], $u['nome'], $codigo, 15);
    if (eh_sqlite()) error_log("[area-funcionario] (teste local) código: $codigo");
    if (!$enviou) db()->prepare('UPDATE redefinicoes SET usado = 1 WHERE usuario_id = ?')->execute([$u['id']]);
    responder(['tipo' => 'email', 'email' => mascarar_email($u['email']), 'enviado' => $enviou]);
}

function acao_redefinir(array $in): void
{
    $cpf = so_digitos((string)($in['cpf'] ?? ''));
    $codigo = so_digitos((string)($in['codigo'] ?? ''));
    $nova = (string)($in['nova'] ?? '');
    $st = db()->prepare('SELECT r.*, u.cpf FROM redefinicoes r JOIN usuarios u ON u.id = r.usuario_id WHERE u.cpf = ? AND u.ativo = 1 AND r.usado = 0 AND r.expira_em > ? ORDER BY r.id DESC LIMIT 1');
    $st->execute([$cpf, agora()]);
    $r = $st->fetch();
    if (!$r || $r['tentativas'] >= 5) responder(['erro' => 'Código vencido. Peça um novo.'], 422);
    if (!password_verify($codigo, $r['codigo_hash'])) {
        db()->prepare('UPDATE redefinicoes SET tentativas = tentativas + 1 WHERE id = ?')->execute([$r['id']]);
        responder(['erro' => 'Código incorreto.'], 422);
    }
    if ($e = senha_ok($nova, $cpf)) responder(['erro' => $e], 422);
    db()->prepare('UPDATE redefinicoes SET usado = 1 WHERE id = ?')->execute([$r['id']]);
    db()->prepare('UPDATE usuarios SET senha_hash = ?, trocar_senha = 0, tentativas = 0, bloqueado_ate = NULL WHERE id = ?')
        ->execute([password_hash($nova, PASSWORD_DEFAULT), $r['usuario_id']]);
    responder(['ok' => true]);
}

/* Confere e normaliza e-mail e telefone (DDD + número, guardado com 55). */
function contato(array $in): array
{
    $email = mb_strtolower(trim((string)($in['email'] ?? '')));
    $tel = so_digitos((string)($in['telefone'] ?? ''));
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) responder(['erro' => 'E-mail inválido.'], 422);
    if ($tel !== '' && strlen($tel) <= 11) $tel = '55' . $tel;
    if ($tel !== '' && (strlen($tel) < 12 || strlen($tel) > 13)) responder(['erro' => 'Celular inválido. Use DDD + número.'], 422);
    return [$email, $tel];
}

/* Cada pessoa edita só o próprio e-mail e celular (pede a senha atual). */
function acao_minha_conta(array $in): void
{
    $u = exigir_login();
    $st = db()->prepare('SELECT senha_hash FROM usuarios WHERE id = ?');
    $st->execute([$u['id']]);
    if (!password_verify((string)($in['senha'] ?? ''), (string)$st->fetchColumn())) responder(['erro' => 'Senha atual incorreta.'], 422);
    [$email, $tel] = contato($in);
    db()->prepare('UPDATE usuarios SET email = ?, telefone = ? WHERE id = ?')->execute([$email, $tel, $u['id']]);
    responder(['ok' => true]);
}

/* ---------- Trilhas ---------- */
function lista_trilha(string $area): array
{
    $sql = 'SELECT id, area, ordem, titulo, resumo, youtube, minutos FROM tutoriais WHERE ativo = 1 AND area = ? ORDER BY ordem, id';
    $st = db()->prepare($sql);
    $st->execute(['geral']);
    $lista = $st->fetchAll();
    if ($area !== 'geral') { $st->execute([$area]); $lista = array_merge($lista, $st->fetchAll()); }
    return $lista;
}

function feitos(int $uid): array
{
    $st = db()->prepare('SELECT tutorial_id FROM progresso WHERE usuario_id = ?');
    $st->execute([$uid]);
    return array_map('intval', $st->fetchAll(PDO::FETCH_COLUMN));
}

function estados(array $lista, array $feitos): array
{
    $achou = false;
    return array_map(function ($t) use ($feitos, &$achou) {
        if (in_array((int)$t['id'], $feitos, true)) return 'done';
        if (!$achou) { $achou = true; return 'current'; }
        return 'locked';
    }, $lista);
}

function area_pedida(array $u): string
{
    $a = (string)($_GET['area'] ?? '');
    return ($u['admin'] && isset(AREAS[$a])) ? $a : $u['area'];
}

function resumo_tut(array $t, string $estado): array
{
    return ['id' => (int)$t['id'], 'area' => $t['area'], 'titulo' => $t['titulo'], 'resumo' => $t['resumo'], 'min' => (int)$t['minutos'], 'video' => $t['youtube'] !== '', 'estado' => $estado];
}

function acao_trilha(): void
{
    $u = exigir_login();
    $area = area_pedida($u);
    $lista = lista_trilha($area);
    $est = estados($lista, feitos((int)$u['id']));
    $out = [];
    foreach ($lista as $i => $t) $out[] = resumo_tut($t, $est[$i]);
    responder(['area' => $area, 'areas' => AREAS, 'tutoriais' => $out, 'usuario' => publico($u), 'telefone' => cfg('telefone')]);
}

function acao_tutorial(): void
{
    $u = exigir_login();
    $id = (int)($_GET['id'] ?? 0);
    $st = db()->prepare('SELECT * FROM tutoriais WHERE id = ? AND ativo = 1');
    $st->execute([$id]);
    $t = $st->fetch();
    if (!$t) responder(['erro' => 'Tutorial não encontrado.'], 404);
    if (!$u['admin'] && $t['area'] !== 'geral' && $t['area'] !== $u['area']) responder(['erro' => 'Este tutorial não é da sua trilha.'], 403);

    $area = $t['area'] === 'geral' ? area_pedida($u) : $t['area'];
    $lista = lista_trilha($area);
    $est = estados($lista, feitos((int)$u['id']));
    $trilha = [];
    $pos = 0;
    foreach ($lista as $i => $x) { $trilha[] = resumo_tut($x, $est[$i]); if ((int)$x['id'] === $id) $pos = $i; }

    $resp = ['area' => $area, 'areas' => AREAS, 'trilha' => $trilha, 'pos' => $pos, 'usuario' => publico($u), 'telefone' => cfg('telefone')];
    if ($est[$pos] === 'locked' && !$u['admin']) {
        $resp['bloqueado'] = true;
    } else {
        $resp['tutorial'] = resumo_tut($t, $est[$pos]) + ['texto' => $t['texto'], 'youtube' => $t['youtube']];
    }
    responder($resp);
}

function acao_concluir(array $in): void
{
    $u = exigir_login();
    $id = (int)($in['id'] ?? 0);
    $st = db()->prepare('SELECT area FROM tutoriais WHERE id = ? AND ativo = 1');
    $st->execute([$id]);
    $areaT = $st->fetchColumn();
    if ($areaT === false) responder(['erro' => 'Tutorial não encontrado.'], 404);
    if (!$u['admin']) {
        $lista = lista_trilha($u['area']);
        $est = estados($lista, feitos((int)$u['id']));
        $i = array_search($id, array_map(fn($t) => (int)$t['id'], $lista), true);
        if ($i === false || $est[$i] === 'locked') responder(['erro' => 'Conclua a etapa anterior primeiro.'], 403);
    }
    $sql = eh_sqlite() ? 'INSERT OR IGNORE INTO progresso (usuario_id, tutorial_id, concluido_em) VALUES (?,?,?)'
                       : 'INSERT IGNORE INTO progresso (usuario_id, tutorial_id, concluido_em) VALUES (?,?,?)';
    db()->prepare($sql)->execute([$u['id'], $id, agora()]);
    responder(['ok' => true]);
}

/* ---------- Administrador ---------- */
function acao_admin(): void
{
    $eu = exigir_admin();
    $usuarios = db()->query('SELECT u.id, u.cpf, u.nome, u.area, u.email, u.telefone, u.admin, u.dono, u.ativo, u.trocar_senha, u.ultimo_acesso, u.bloqueado_ate,
        (SELECT COUNT(*) FROM progresso p JOIN tutoriais t ON t.id = p.tutorial_id WHERE p.usuario_id = u.id AND t.ativo = 1 AND (t.area = \'geral\' OR t.area = u.area)) AS feitos
        FROM usuarios u ORDER BY u.dono DESC, u.admin DESC, u.nome')->fetchAll();
    $totais = [];
    foreach (array_keys(AREAS) as $a) $totais[$a] = count(lista_trilha($a));
    foreach ($usuarios as &$x) {
        foreach (['id', 'feitos'] as $k) $x[$k] = (int)$x[$k];
        foreach (['admin', 'dono', 'ativo', 'trocar_senha'] as $k) $x[$k] = (bool)$x[$k];
        $x['total'] = $totais[$x['area']] ?? 0;
        $x['bloqueado'] = $x['bloqueado_ate'] && strtotime($x['bloqueado_ate']) > time();
        unset($x['bloqueado_ate']);
        $x['podeEditar'] = pode_mexer($eu, $x);
    }
    $tut = db()->query('SELECT id, area, ordem, titulo, resumo, youtube, minutos, texto, ativo FROM tutoriais ORDER BY area, ordem, id')->fetchAll();
    foreach ($tut as &$t) { foreach (['id', 'ordem', 'minutos'] as $k) $t[$k] = (int)$t[$k]; $t['ativo'] = (bool)$t['ativo']; }
    responder(['usuarios' => $usuarios, 'tutoriais' => $tut, 'areas' => AREAS, 'telefone' => cfg('telefone'), 'souDono' => $eu['dono'], 'meuId' => (int)$eu['id']]);
}

/* Hierarquia: o dono (admin 00) mexe em todos, menos em si mesmo pelo painel
   (ele usa "Minha conta"). Os outros admins só mexem em funcionários comuns. */
function pode_mexer(array $eu, array $alvo): bool
{
    if (!empty($alvo['dono'])) return false;
    if ((int)$alvo['id'] === (int)$eu['id']) return false;
    if (!empty($alvo['admin']) && !$eu['dono']) return false;
    return true;
}

function alvo(int $id): array
{
    $st = db()->prepare('SELECT id, cpf, admin, dono FROM usuarios WHERE id = ?');
    $st->execute([$id]);
    $a = $st->fetch();
    if (!$a) responder(['erro' => 'Funcionário não encontrado.'], 404);
    $a['admin'] = (bool)$a['admin']; $a['dono'] = (bool)$a['dono'];
    return $a;
}

function acao_salvar_usuario(array $in): void
{
    $eu = exigir_admin();
    $id = (int)($in['id'] ?? 0);
    $nome = trim(preg_replace('/\s+/', ' ', (string)($in['nome'] ?? '')));
    $area = (string)($in['area'] ?? '');
    $ativo = !empty($in['ativo']) ? 1 : 0;
    $admin = !empty($in['admin']) ? 1 : 0;
    if (mb_strlen($nome) < 3) responder(['erro' => 'Digite o nome completo.'], 422);
    if (!isset(AREAS[$area])) responder(['erro' => 'Escolha a área.'], 422);
    [$email, $tel] = contato($in);
    if ($admin && !$eu['dono']) responder(['erro' => 'Só o administrador 00 pode criar ou mudar administradores.'], 403);
    if ($id) {
        $a = alvo($id);
        if (!pode_mexer($eu, $a)) responder(['erro' => 'Você não tem permissão para alterar esta conta.'], 403);
        db()->prepare('UPDATE usuarios SET nome = ?, area = ?, email = ?, telefone = ?, ativo = ?, admin = ? WHERE id = ?')
            ->execute([$nome, $area, $email, $tel, $ativo, $eu['dono'] ? $admin : (int)$a['admin'], $id]);
    } else {
        $cpf = so_digitos((string)($in['cpf'] ?? ''));
        if (!cpf_valido($cpf)) responder(['erro' => 'CPF inválido.'], 422);
        $st = db()->prepare('SELECT 1 FROM usuarios WHERE cpf = ?');
        $st->execute([$cpf]);
        if ($st->fetchColumn()) responder(['erro' => 'Este CPF já está cadastrado.'], 422);
        db()->prepare('INSERT INTO usuarios (cpf, nome, area, email, telefone, senha_hash, trocar_senha, admin, dono, ativo, criado_em) VALUES (?,?,?,?,?,?,1,?,0,1,?)')
            ->execute([$cpf, $nome, $area, $email, $tel, password_hash($cpf, PASSWORD_DEFAULT), $admin, agora()]);
    }
    responder(['ok' => true]);
}

/* Lista colada do Excel/planilha: uma pessoa por linha -> CPF ; Nome ; Área ; E-mail ; Celular (os 2 últimos opcionais) */
function acao_importar(array $in): void
{
    exigir_admin();
    $mapa = [];
    foreach (AREAS as $k => $v) { $mapa[$k] = $k; $mapa[mb_strtolower($v)] = $k; }
    $mapa['vigilancia'] = 'vigilancia';
    $ok = 0; $erros = [];
    $existe = db()->prepare('SELECT 1 FROM usuarios WHERE cpf = ?');
    $ins = db()->prepare('INSERT INTO usuarios (cpf, nome, area, email, telefone, senha_hash, trocar_senha, admin, ativo, criado_em) VALUES (?,?,?,?,?,?,1,0,1,?)');
    foreach (preg_split('/\r?\n/', (string)($in['texto'] ?? '')) as $n => $linha) {
        if (trim($linha) === '') continue;
        $p = array_map('trim', preg_split(preg_match('/[;\t]/', $linha) ? '/[;\t]/' : '/,/', $linha, 5));
        $cpf = so_digitos($p[0] ?? '');
        $nome = $p[1] ?? '';
        $area = $mapa[mb_strtolower($p[2] ?? '')] ?? null;
        $l = 'Linha ' . ($n + 1) . ': ';
        if (!cpf_valido($cpf)) { $erros[] = $l . 'CPF inválido'; continue; }
        if (mb_strlen($nome) < 3) { $erros[] = $l . 'nome faltando'; continue; }
        if (!$area) { $erros[] = $l . 'área desconhecida (' . ($p[2] ?? '') . ')'; continue; }
        $email = mb_strtolower($p[3] ?? '');
        $tel = so_digitos($p[4] ?? '');
        if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) { $erros[] = $l . 'e-mail inválido'; continue; }
        if ($tel !== '' && strlen($tel) <= 11) $tel = '55' . $tel;
        $existe->execute([$cpf]);
        if ($existe->fetchColumn()) { $erros[] = $l . 'CPF já cadastrado'; continue; }
        $ins->execute([$cpf, $nome, $area, $email, $tel, password_hash($cpf, PASSWORD_DEFAULT), agora()]);
        $ok++;
    }
    responder(['ok' => true, 'importados' => $ok, 'erros' => $erros]);
}

function acao_resetar_senha(array $in): void
{
    $eu = exigir_admin();
    $id = (int)($in['id'] ?? 0);
    $a = alvo($id);
    if (!pode_mexer($eu, $a)) responder(['erro' => 'Você não tem permissão para alterar esta conta.'], 403);
    $cpf = $a['cpf'];
    db()->prepare('UPDATE usuarios SET senha_hash = ?, trocar_senha = 1, tentativas = 0, bloqueado_ate = NULL WHERE id = ?')
        ->execute([password_hash($cpf, PASSWORD_DEFAULT), $id]);
    responder(['ok' => true]);
}

function acao_salvar_tutorial(array $in): void
{
    exigir_admin();
    $id = (int)($in['id'] ?? 0);
    $titulo = trim((string)($in['titulo'] ?? ''));
    $area = (string)($in['area'] ?? '');
    $yt = trim((string)($in['youtube'] ?? ''));
    $ytId = $yt === '' ? '' : youtube_id($yt);
    if ($titulo === '') responder(['erro' => 'Dê um título ao tutorial.'], 422);
    if (!isset(AREAS[$area])) responder(['erro' => 'Escolha a área.'], 422);
    if ($yt !== '' && $ytId === '') responder(['erro' => 'Link do YouTube não reconhecido.'], 422);
    $d = [$area, max(1, (int)($in['ordem'] ?? 1)), mb_substr($titulo, 0, 160), mb_substr(trim((string)($in['resumo'] ?? '')), 0, 255), $ytId,
          max(1, (int)($in['minutos'] ?? 5)), (string)($in['texto'] ?? ''), !empty($in['ativo']) ? 1 : 0];
    if ($id) {
        $d[] = $id;
        db()->prepare('UPDATE tutoriais SET area=?, ordem=?, titulo=?, resumo=?, youtube=?, minutos=?, texto=?, ativo=? WHERE id=?')->execute($d);
    } else {
        db()->prepare('INSERT INTO tutoriais (area, ordem, titulo, resumo, youtube, minutos, texto, ativo) VALUES (?,?,?,?,?,?,?,?)')->execute($d);
    }
    responder(['ok' => true]);
}

function acao_salvar_config(array $in): void
{
    $eu = exigir_admin();
    if (!$eu['dono']) responder(['erro' => 'Só o administrador 00 muda o WhatsApp de suporte.'], 403);
    [, $tel] = contato(['telefone' => $in['telefone'] ?? '']);
    db()->prepare('UPDATE config SET valor = ? WHERE chave = ?')->execute([$tel, 'telefone']);
    responder(['ok' => true]);
}

/* Botão "Enviar e-mail de teste" do Painel → Conta */
function acao_teste_envio(array $in): void
{
    $eu = exigir_admin();
    if ($eu['email'] === '') responder(['erro' => 'Cadastre o seu e-mail em "Minha conta" primeiro.'], 422);
    $codigo = str_pad((string)random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    $ok = enviar_email_codigo($eu['email'], $eu['nome'], $codigo, 15);
    responder($ok ? ['ok' => true, 'msg' => 'E-mail de teste enviado para ' . $eu['email'] . '. Confira também o spam.']
                  : ['erro' => 'O e-mail não saiu deste servidor. Na hospedagem (GoDaddy/Hostinger) ele sai normalmente; no PC de teste não existe servidor de e-mail.'], $ok ? 200 : 502);
}
