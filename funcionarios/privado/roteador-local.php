<?php
/* Só para testar no computador (php -S). Imita o .htaccess da hospedagem:
   endereços sem .html/.php, pastas internas bloqueadas e cabeçalhos de segurança. */
$root = $_SERVER['DOCUMENT_ROOT'];
$p = rawurldecode((string)parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if (preg_match('~(/privado/|/\.(?!well-known/)|\.(md|sql|sqlite|sqlite3|db|log|bak|csv|lock|env|ini)$)~i', $p)) { http_response_code(404); exit('404'); }
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()');
header('Cross-Origin-Opener-Policy: same-origin');
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://api.qrserver.com; frame-src https://www.google.com https://www.youtube-nocookie.com; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
$base = $root . rtrim($p, '/');
$html = null;
if (is_dir($root . $p) && is_file(rtrim($root . $p, '/') . '/index.html')) $html = rtrim($root . $p, '/') . '/index.html';
elseif (is_file($root . $p) && str_ends_with($p, '.html')) $html = $root . $p;
elseif (!file_exists($root . $p) && is_file($base . '.php')) { chdir(dirname($base)); require $base . '.php'; return true; }
elseif (!file_exists($root . $p) && is_file($base . '.html')) $html = $base . '.html';
if ($html) { header('Content-Type: text/html; charset=utf-8'); readfile($html); return true; }
if (is_dir($root . $p)) { http_response_code(404); exit('404'); }
return false;
