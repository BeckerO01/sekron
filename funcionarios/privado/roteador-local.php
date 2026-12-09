<?php
/* Só para testar no computador (php -S). Faz /funcionarios/tutoriais abrir tutoriais.html, como o .htaccess faz na hospedagem. */
$root = $_SERVER['DOCUMENT_ROOT'];
$p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('~/privado/~', $p)) { http_response_code(403); exit('403'); }
if ($p !== '/' && !file_exists($root . $p) && file_exists($root . rtrim($p, '/') . '.html')) { readfile($root . rtrim($p, '/') . '.html'); return true; }
return false;
