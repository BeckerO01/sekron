# Área do funcionário: como colocar no ar

Funciona em qualquer hospedagem com PHP 8+ e MySQL (GoDaddy, Hostinger).

1. **Crie um banco MySQL** no painel da hospedagem (anote nome do banco, usuário e senha).
2. **Copie `config.exemplo.php` para `config.php`** nesta pasta e preencha:
   - `admin_cpf`: CPF do administrador (só números);
   - dados do banco (`driver` = `mysql`, host normalmente `localhost`);
   - `email_remetente`: um e-mail do domínio do site.
3. Envie o site. No **primeiro acesso** a `/funcionarios/` o sistema cria as tabelas sozinho
   (as mesmas de `schema.sql`) e os tutoriais de exemplo.
4. Entre com o CPF do admin e, como senha, o próprio CPF. O sistema pede para criar a senha definitiva.
5. No **Painel → Conta**, cadastre o e-mail (recebe o código se o admin esquecer a senha)
   e o telefone/WhatsApp (aparece para os funcionários).

## Cadastrar funcionários
Painel → Funcionários → **Importar lista**: cole do Excel uma pessoa por linha,
`CPF ; Nome ; Área` (veja `modelo-funcionarios.csv`). A primeira senha de cada um é o CPF,
e no primeiro acesso a pessoa cria a dela.

## Segurança (Medidas de segurança mínima)
- Esta pasta (`privado/`) e arquivos internos (.git, .env, .md, .sql, banco) são bloqueados pelo `.htaccess`.
- `config.php` e o banco de teste (`dados/*.sqlite`) não vão para o GitHub. Banco MySQL só pelo `localhost`.
- Senhas com hash (bcrypt). Login: 10 erros em 10 min (por CPF e por IP) bloqueia; cada bloqueio dobra (10, 20, 40 min... até 24 h).
- Todo login fica registrado (Painel → Acessos, 90 dias). Aparelho novo e bloqueios mandam e-mail para o administrador 00.
- Senha provisória (CPF) vence em 7 dias; código do e-mail vence em 15 min e vale uma vez.
- Sessão: cookie HttpOnly + Secure + SameSite=Strict; cai após 2 h parado (30 min para admin) e se o navegador mudar.
- CSRF: token em todo envio + bloqueio de pedidos vindos de outro site (Origin / Sec-Fetch-Site). CORS fechado.
- Cabeçalhos de segurança e CSP no `.htaccess` da raiz. Erros nunca aparecem na tela.
- Uploads: ainda não existem. Se surgirem, use `validar_upload()` (lista branca PDF/JPG/PNG/WEBP, máx. 5 MB).

## Testar no computador
`driver` = `sqlite` no `config.php` e, na pasta do site: `php -S localhost:8087 funcionarios/privado/roteador-local.php`.

Na hospedagem, confira o `admin_cpf`, o banco e o `email_remetente` no `config.php`, e cadastre o seu e-mail em "Minha conta" para receber os alertas.
