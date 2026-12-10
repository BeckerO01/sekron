<?php
/* Envio do código por e-mail (HTML com a identidade Sekron). */
declare(strict_types=1);

/* ---------- E-mail ---------- */
function email_codigo_html(string $nome, string $codigo, int $minutos, string $logoSrc, string $para = 'senha'): string
{
    $uso = $para === 'email' ? 'confirmar o seu e-mail na área do funcionário do Grupo Sekron' : 'criar uma senha nova na área do funcionário do Grupo Sekron';
    $naoFoi = $para === 'email' ? 'Ignore este e-mail. Ninguém vai usar este endereço sem o código' : 'Ignore este e-mail. Sua senha continua a mesma';
    $primeiro = htmlspecialchars(explode(' ', trim($nome))[0] ?: 'tudo bem', ENT_QUOTES, 'UTF-8');
    $digitos = '';
    foreach (str_split($codigo) as $d) {
        $digitos .= '<td style="padding:0 4px"><div style="width:44px;height:56px;line-height:56px;border-radius:12px;background:#15181d;border:1px solid #3a3220;color:#fabe21;font:700 28px/56px \'Courier New\',monospace;text-align:center">' . $d . '</div></td>';
    }
    $ano = date('Y');
    return <<<HTML
<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>Seu código de acesso</title></head>
<body style="margin:0;padding:0;background:#07080a">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">Seu código é $codigo. Vale por $minutos minutos.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07080a">
<tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td align="center" style="padding:0 0 24px">
      <img src="$logoSrc" width="84" height="84" alt="Grupo Sekron" style="display:block;border:0">
      <div style="margin-top:10px;font:700 13px Arial,Helvetica,sans-serif;letter-spacing:4px;color:#f3f1ea">GRUPO SEKRON</div>
    </td></tr>
    <tr><td style="background:#0c0e11;border:1px solid #2a2416;border-radius:20px;padding:36px 32px">
      <div style="height:3px;width:40px;background:#fabe21;border-radius:3px;margin-bottom:22px"></div>
      <div style="font:600 12px Arial,Helvetica,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#fabe21">Área do funcionário</div>
      <h1 style="margin:10px 0 14px;font:700 26px/1.2 Arial,Helvetica,sans-serif;color:#f3f1ea">Olá, $primeiro. Aqui está o seu código.</h1>
      <p style="margin:0 0 26px;font:400 15px/1.6 Arial,Helvetica,sans-serif;color:#b9b6ab">Use este código para $uso.</p>
      <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 26px"><tr>$digitos</tr></table>
      <p style="margin:0 0 24px;text-align:center;font:400 13px Arial,Helvetica,sans-serif;color:#9b998f">Vale por <strong style="color:#f3f1ea">$minutos minutos</strong> e só pode ser usado uma vez.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="background:#15130c;border:1px solid #3a3220;border-radius:12px;padding:14px 16px;font:400 13.5px/1.55 Arial,Helvetica,sans-serif;color:#d9d4c2">
        <strong style="color:#fabe21">Não foi você?</strong> $naoFoi, e a Sekron nunca pede este código por telefone.
      </td></tr></table>
    </td></tr>
    <tr><td align="center" style="padding:22px 8px 0;font:400 12px/1.6 Arial,Helvetica,sans-serif;color:#6f6d66">
      © $ano Grupo Sekron · Há 23 anos, nossa família cuidando da sua.<br>E-mail automático, não precisa responder.
    </td></tr>
  </table>
</td></tr></table>
</body></html>
HTML;
}

function email_codigo_texto(string $nome, string $codigo, int $minutos): string
{
    $primeiro = explode(' ', trim($nome))[0] ?: '';
    return "Olá, $primeiro.\n\nSeu código para criar uma senha nova na área do funcionário do Grupo Sekron é: $codigo\n\n"
        . "Vale por $minutos minutos e só pode ser usado uma vez.\n\nNão foi você? Ignore este e-mail. Sua senha continua a mesma.\n\nGrupo Sekron";
}

/* Envia HTML + texto, com o logo embutido (aparece mesmo sem o site no ar). */
function enviar_email(string $para, string $assuntoTxt, string $html, string $texto): bool
{
    $para = trim($para);
    if (!filter_var($para, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $para)) return false; // bloqueia injeção de cabeçalho
    // Só para testar no PC (php -S, sem servidor de e-mail): com 'email_teste' => true no config.php,
    // o e-mail vira um arquivo em privado/dados/ultimo-email.txt em vez de ser enviado.
    if (!empty(config()['email_teste']) && PHP_SAPI === 'cli-server') {
        @file_put_contents(__DIR__ . '/dados/ultimo-email.txt', "Para: $para\nAssunto: $assuntoTxt\n\n$texto\n");
        return true;
    }
    $de = (string)(config()['email_remetente'] ?? '');
    if (!filter_var($de, FILTER_VALIDATE_EMAIL)) $de = '';
    $logo = __DIR__ . '/../../assets/img/logo.png';
    $b1 = 'alt_' . bin2hex(random_bytes(8));
    $b2 = 'rel_' . bin2hex(random_bytes(8));
    $assunto = '=?UTF-8?B?' . base64_encode($assuntoTxt) . '?=';

    $hdr = "MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary=\"$b2\"\r\n";
    if ($de) $hdr .= 'From: =?UTF-8?B?' . base64_encode('Grupo Sekron') . "?= <$de>\r\nReply-To: $de\r\n";

    $corpo = "--$b2\r\nContent-Type: multipart/alternative; boundary=\"$b1\"\r\n\r\n"
        . "--$b1\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($texto)) . "\r\n"
        . "--$b1\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split(base64_encode($html)) . "\r\n"
        . "--$b1--\r\n";
    if (is_file($logo)) {
        $corpo .= "--$b2\r\nContent-Type: image/png; name=\"logo.png\"\r\nContent-Transfer-Encoding: base64\r\nContent-ID: <logo-sekron>\r\nContent-Disposition: inline; filename=\"logo.png\"\r\n\r\n"
            . chunk_split(base64_encode((string)file_get_contents($logo))) . "\r\n";
    }
    $corpo .= "--$b2--\r\n";

    $smtp = config()['smtp'] ?? null;
    if (is_array($smtp) && !empty($smtp['host']) && !empty($smtp['usuario'])) {
        // Envio autenticado (SMTP da caixa de e-mail): chega muito mais na caixa de entrada que o mail() do PHP
        $de = filter_var((string)($smtp['usuario']), FILTER_VALIDATE_EMAIL) ? (string)$smtp['usuario'] : $de;
        $dom = substr(strrchr($de, '@') ?: '@sekron.local', 1);
        $hdrSmtp = 'Date: ' . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . "@$dom>\r\n"
            . 'From: =?UTF-8?B?' . base64_encode('Grupo Sekron') . "?= <$de>\r\nReply-To: $de\r\nTo: <$para>\r\nSubject: $assunto\r\n"
            . "MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary=\"$b2\"\r\n";
        $ok = smtp_enviar($smtp, $de, $para, $hdrSmtp . "\r\n" . $corpo);
    } else {
        $ok = @mail($para, $assunto, $corpo, $hdr, $de ? '-f' . $de : '');
    }
    if (!$ok) error_log('[area-funcionario] falha ao enviar e-mail: ' . $assuntoTxt);
    return $ok;
}

/* Cliente SMTP mínimo (SSL na porta 465, ou STARTTLS na 587), com AUTH LOGIN. */
function smtp_enviar(array $c, string $de, string $para, string $mensagem): bool
{
    $porta = (int)($c['porta'] ?? 465);
    $host = (string)$c['host'];
    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host]]);
    $fp = @stream_socket_client(($porta === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $porta, $en, $es, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) { error_log("[area-funcionario] SMTP sem conexão: $es"); return false; }
    stream_set_timeout($fp, 15);
    $ler = function () use ($fp): string { $r = ''; while (($l = fgets($fp, 1024)) !== false) { $r .= $l; if (strlen($l) < 4 || $l[3] === ' ') break; } return $r; };
    $cmd = function (string $linha, string $espera) use ($fp, $ler): bool {
        if ($linha !== '') fwrite($fp, $linha . "\r\n");
        $r = $ler();
        if (strpos($r, $espera) !== 0) { error_log('[area-funcionario] SMTP: ' . trim(preg_replace('/\s+/', ' ', $r))); return false; }
        return true;
    };
    $nome = $_SERVER['SERVER_NAME'] ?? 'localhost';
    $ok = $cmd('', '220') && $cmd("EHLO $nome", '250');
    if ($ok && $porta !== 465 && ($c["tls"] ?? true)) {
        $ok = $cmd('STARTTLS', '220') && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && $cmd("EHLO $nome", '250');
    }
    $ok = $ok && $cmd('AUTH LOGIN', '334') && $cmd(base64_encode((string)$c['usuario']), '334') && $cmd(base64_encode((string)($c['senha'] ?? '')), '235')
        && $cmd("MAIL FROM:<$de>", '250') && $cmd("RCPT TO:<$para>", '25') && $cmd('DATA', '354');
    if ($ok) {
        $mensagem = preg_replace('/^\./m', '..', str_replace(["\r\n", "\n"], ["\n", "\r\n"], $mensagem)); // ponto no início da linha
        $ok = $cmd($mensagem . "\r\n.", '250');
    }
    @fwrite($fp, "QUIT\r\n"); @fclose($fp);
    return $ok;
}

function enviar_email_confirmacao(string $para, string $nome, string $codigo, int $minutos): bool
{
    $primeiro = explode(' ', trim($nome))[0] ?: '';
    $txt = "Olá, $primeiro.\n\nSeu código para confirmar este e-mail na área do funcionário do Grupo Sekron é: $codigo\n\nVale por $minutos minutos.\n\nNão foi você? Ignore este e-mail.\n\nGrupo Sekron";
    return enviar_email($para, "$codigo é o código para confirmar seu e-mail | Grupo Sekron", email_codigo_html($nome, $codigo, $minutos, 'cid:logo-sekron', 'email'), $txt);
}

function enviar_email_codigo(string $para, string $nome, string $codigo, int $minutos): bool
{
    return enviar_email($para, "$codigo é o seu código | Grupo Sekron",
        email_codigo_html($nome, $codigo, $minutos, 'cid:logo-sekron'), email_codigo_texto($nome, $codigo, $minutos));
}

/* Alerta de segurança (login estranho, bloqueios) */
function email_alerta_html(string $titulo, string $detalhe, string $logoSrc): string
{
    $t = htmlspecialchars($titulo, ENT_QUOTES, 'UTF-8');
    $d = nl2br(htmlspecialchars($detalhe, ENT_QUOTES, 'UTF-8'));
    $ano = date('Y');
    return <<<HTML
<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>$t</title></head>
<body style="margin:0;padding:0;background:#07080a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#07080a"><tr><td align="center" style="padding:32px 16px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">
    <tr><td align="center" style="padding:0 0 24px"><img src="$logoSrc" width="72" height="72" alt="Grupo Sekron" style="display:block;border:0"></td></tr>
    <tr><td style="background:#0c0e11;border:1px solid #4a1f1b;border-radius:20px;padding:32px">
      <div style="font:600 12px Arial,Helvetica,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#ff5a4e">Alerta de segurança</div>
      <h1 style="margin:10px 0 16px;font:700 22px/1.25 Arial,Helvetica,sans-serif;color:#f3f1ea">$t</h1>
      <div style="font:400 14.5px/1.65 Arial,Helvetica,sans-serif;color:#d9d4c2;background:#15181d;border-radius:12px;padding:16px">$d</div>
      <p style="margin:18px 0 0;font:400 13px/1.6 Arial,Helvetica,sans-serif;color:#9b998f">Veja todos os acessos em Painel → Acessos.</p>
    </td></tr>
    <tr><td align="center" style="padding:20px 8px 0;font:400 12px Arial,Helvetica,sans-serif;color:#6f6d66">© $ano Grupo Sekron · aviso automático</td></tr>
  </table>
</td></tr></table></body></html>
HTML;
}

function enviar_email_alerta(string $para, string $titulo, string $detalhe): bool
{
    return enviar_email($para, "Alerta: $titulo | Grupo Sekron", email_alerta_html($titulo, $detalhe, 'cid:logo-sekron'), "$titulo\n\n$detalhe\n\nGrupo Sekron");
}

function mascarar_email(string $email): string
{
    [$n, $d] = explode('@', $email) + ['', ''];
    return substr($n, 0, 2) . str_repeat('•', max(1, strlen($n) - 2)) . '@' . $d;
}

