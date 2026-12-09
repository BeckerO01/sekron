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

## Segurança
- Esta pasta (`privado/`) é bloqueada para o navegador pelo `.htaccess`.
- `config.php` e o banco de teste (`dados/*.sqlite`) não vão para o GitHub.
- Senhas guardadas com hash (bcrypt). 5 erros seguidos bloqueiam o CPF por 15 minutos.

## Testar no computador
`driver` = `sqlite` no `config.php` e, na pasta do site: `php -S localhost:8087 funcionarios/privado/roteador-local.php`.
