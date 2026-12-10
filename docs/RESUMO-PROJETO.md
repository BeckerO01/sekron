# Sekron — Resumo do projeto

> Busque por palavra-chave: `FEITO`, `HEADER`, `LOGIN`, `ADMIN`, `SEGURANCA`, `COOKIES`, `MAURICIO`, `HERO`, `EMAIL`, `NO-AR`, `PUBLICAR`, `PENDENTE`, `PREFERENCIAS`.
> Repositório público: nenhum CPF, senha, e-mail pessoal ou chave aqui.

## NO-AR
Site: https://sekron.pedroprendim.com (Hostinger). Site final vai para a GoDaddy.

## FEITO

### HEADER
- Ícone do funcionário (vigilante) → `/funcionarios/` e link Ouvidoria no menu.
- Botões com raio 15px, mesma altura, vidro (liquid-glass) com hover clareando.

### LOGIN (área do funcionário)
- Real: PHP + MySQL (SQLite para teste local).
- Login por CPF. 1º acesso: senha = CPF, troca obrigatória.
- E-mail obrigatório, confirmado por código de 6 dígitos. Sem SMS.
- Login novo "Sign In Page" (React, 2 colunas) pronto na branch `claude/project-thread-0va6sl`, ainda não publicado.

### ADMIN
- Administrador 00 = dono, único que promove admins.
- Painel: cadastro e importação `CPF;Nome;Área`, reset de senha, tutoriais (YouTube não listado), acessos suspeitos.

### SEGURANCA
- 22 medidas aplicadas (hash, CSRF, limite de login, cabeçalhos, CORS, etc.).
- Pentest: 61/61 ataques barrados.

### COOKIES
- Aviso em vidro, texto curto, botão "Aceitar 🍪", **sem som**.

### MAURICIO (assistente)
- 100% local, **sem API externa**.
- Treinar: `node ferramentas/treinar-mauricio.js` (rodar de novo quando mudar texto do site).
- Filtro de ódio/assédio, LGPD (não pede CPF/senha, "apaga meus dados"), PT/EN/ES.
- Testes em `testes/`.

### HERO
- Fundo preto + "SEKRON" gigante amarelo revelado pelo mouse, em todas as páginas.
- Home tem botão V1/V2. Painéis de serviços mais estreitos.

### EMAIL
- Código enviado via SMTP Hostinger (remetente `nao-responda@`).
- Senha só no servidor em `funcionarios/privado/smtp.php` (fora do git).

## PUBLICAR
- Sessão no PC (Remote Control) gera a upload URL pelo conector Hostinger e envia com `curl.exe`.
- **Nunca** enviar/sobrescrever `config.php` nem `smtp.php`.

## PENDENTE (amanhã)
1. Merge do PR 10 (Becker).
2. Clicar no link de confirmação do encaminhamento enviado ao e-mail de contato.
3. Aprovar e publicar o login novo (prévia local porta 8091, branch `claude/project-thread-0va6sl`).
4. Trocar a senha da caixa `nao-responda@` (apareceu no chat).
5. Importar os CPFs dos funcionários quando chegarem.
6. Migrar o site para a GoDaddy.
7. Se o e-mail for bloqueado de novo (MailChannels): pedir à Hostinger para liberar o remetente.

## PREFERENCIAS
- Respostas curtas, em português, tom de amigo.
- Sem API externa. Sem som. Botões 15px. Sem inclinação no hover.
- Mostrar mudanças por prévia em localhost, não por prints.
