<?php
/* Copie este arquivo para "config.php" (na mesma pasta) e preencha.
   O config.php NÃO vai para o GitHub (está no .gitignore). */
return [
    // CPF do administrador (só números). No 1º acesso a senha é o próprio CPF
    // e o sistema obriga a criar uma senha nova.
    'admin_cpf'  => '00000000000',
    'admin_nome' => 'Administrador',

    // Banco de dados. Na hospedagem: MySQL. Para testar no PC: 'sqlite'.
    'db' => [
        'driver' => 'mysql',            // 'mysql' ou 'sqlite'
        'host'   => 'localhost',
        'porta'  => 3306,
        'nome'   => 'NOME_DO_BANCO',
        'usuario'=> 'USUARIO_DO_BANCO',
        'senha'  => 'SENHA_DO_BANCO',
        'arquivo'=> __DIR__ . '/dados/area.sqlite',   // só para sqlite
    ],

    // Remetente dos e-mails de recuperação de senha (use um e-mail do domínio do site)
    'email_remetente' => 'nao-responda@gruposekron.com.br',

    // E-mail por SMTP (recomendado): crie o arquivo smtp.php nesta pasta com
    // <?php return ['host' => 'smtp.hostinger.com', 'porta' => 465, 'usuario' => 'caixa@dominio', 'senha' => '...'];

    // Domínios extras que podem chamar a API (o próprio domínio do site já é liberado).
    // Ex.: ['gruposekron.com.br', 'www.gruposekron.com.br']
    'dominios' => [],

];
