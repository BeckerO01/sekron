<?php
/* Painel: a página só é entregue para administrador logado (trancada no servidor). */
declare(strict_types=1);
require __DIR__ . '/privado/bootstrap.php';
iniciar_sessao();
$u = usuario_atual();
if (!$u || !$u['admin'] || $u['trocar_senha']) { header('Location: ./', true, 302); exit; }
header('Cache-Control: no-store');
header('X-Frame-Options: DENY');
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <title>Painel do administrador | Área do funcionário</title>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#07080a">
  <link rel="icon" href="../assets/img/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="area.css?v=20261210b">
</head>
<body data-page="admin">
  <header class="header">
    <div class="container header-inner">
      <a href="tutoriais" class="brand" aria-label="Início da área do funcionário"><img src="../assets/img/logo.png" alt="Grupo Sekron" width="60" height="60"><span class="brand-text"><strong>GRUPO SEKRON</strong>Painel do administrador</span></a>
      <div class="user">
        <span class="avatar" id="avatar"></span>
        <span class="user-name"><span id="userNome"></span><small id="userCargo">Administrador</small></span>
        <a class="btn btn--ghost btn--sm" href="tutoriais">Trilha</a>
        <a class="btn btn--ghost btn--sm" href="conta">Minha conta</a>
        <button class="btn btn--ghost btn--sm" id="sair" type="button">Sair</button>
      </div>
    </div>
  </header>

  <main class="container adm">
    <p class="eyebrow">Painel</p>
    <h1 class="adm-title">Administração</h1>
    <nav class="tabs" role="tablist">
      <button class="chip is-on" data-tab="func" role="tab">Funcionários <b id="nFunc"></b></button>
      <button class="chip" data-tab="tut" role="tab">Tutoriais <b id="nTut"></b></button>
      <button class="chip" data-tab="acessos" role="tab">Acessos <b id="nSusp"></b></button>
      <button class="chip" data-tab="conta" role="tab">Suporte e e-mail</button>
    </nav>
    <p class="alert" id="aviso" role="status" hidden></p>

    <!-- ========== Funcionários ========== -->
    <section class="tab" id="tab-func">
      <div class="adm-bar">
        <div class="input adm-search"><input id="busca" placeholder="Buscar por nome ou CPF"></div>
        <button class="btn btn--ghost btn--sm" id="btnImportar" type="button">Importar lista</button>
        <button class="btn btn--gold btn--sm" id="btnNovoFunc" type="button">+ Novo funcionário</button>
      </div>

      <form class="box adm-form" id="formFunc" hidden novalidate>
        <h3 id="formFuncTitulo">Novo funcionário</h3>
        <input type="hidden" id="fId">
        <div class="adm-grid">
          <div class="field"><label for="fCpf">CPF</label><div class="input"><input id="fCpf" inputmode="numeric" placeholder="000.000.000-00"></div></div>
          <div class="field"><label for="fNome">Nome completo</label><div class="input"><input id="fNome" autocomplete="off"></div></div>
          <div class="field"><label for="fArea">Área</label><div class="input"><select id="fArea"></select></div></div>
          <div class="field"><label for="fEmail">E-mail (opcional)</label><div class="input"><input id="fEmail" type="email" autocomplete="off"></div></div>
          <div class="field adm-span2"><label for="fTel">Celular (opcional)</label><div class="input"><input id="fTel" inputmode="tel" autocomplete="off" placeholder="(41) 99999-9999"></div></div>
        </div>
        <div class="adm-checks">
          <label class="check" id="fAtivoBox"><input type="checkbox" id="fAtivo" checked> Acesso ativo</label>
          <label class="check" id="fAdminBox" hidden><input type="checkbox" id="fAdmin"> Administrador (pode entrar no painel)</label>
        </div>
        <p class="adm-note" id="fNota">A primeira senha é o CPF (só números). No primeiro acesso a pessoa cria a senha dela.</p>
        <div class="adm-actions"><button class="btn btn--gold btn--sm" type="submit">Salvar</button><button class="btn btn--ghost btn--sm" type="button" data-fechar>Cancelar</button></div>
      </form>

      <form class="box adm-form" id="formImp" hidden novalidate>
        <h3>Importar lista de funcionários</h3>
        <p class="adm-note">Cole uma pessoa por linha: <code>CPF ; Nome ; Área ; E-mail ; Celular</code> (e-mail e celular são opcionais). Dá para copiar as 3 colunas direto do Excel. Áreas: <span id="impAreas"></span>.</p>
        <textarea id="impTexto" rows="7" placeholder="123.456.789-09; Maria da Silva; Portaria"></textarea>
        <div class="adm-actions"><button class="btn btn--gold btn--sm" type="submit">Importar</button><button class="btn btn--ghost btn--sm" type="button" data-fechar>Cancelar</button></div>
        <ul class="adm-erros" id="impErros"></ul>
      </form>

      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Nome</th><th>CPF</th><th>Área</th><th>Contato</th><th>Progresso</th><th>Último acesso</th><th>Situação</th><th></th></tr></thead>
          <tbody id="listaFunc"></tbody>
        </table>
      </div>
    </section>

    <!-- ========== Tutoriais ========== -->
    <section class="tab" id="tab-tut" hidden>
      <div class="adm-bar">
        <div class="track-switch" id="filtroArea"></div>
        <button class="btn btn--gold btn--sm" id="btnNovoTut" type="button">+ Novo tutorial</button>
      </div>

      <form class="box adm-form" id="formTut" hidden novalidate>
        <h3 id="formTutTitulo">Novo tutorial</h3>
        <input type="hidden" id="tId">
        <div class="adm-grid">
          <div class="field adm-span2"><label for="tTitulo">Título</label><div class="input"><input id="tTitulo" maxlength="160"></div></div>
          <div class="field"><label for="tArea">Área</label><div class="input"><select id="tArea"></select></div></div>
          <div class="field"><label for="tOrdem">Posição na trilha</label><div class="input"><input id="tOrdem" type="number" min="1" value="1"></div></div>
          <div class="field adm-span2"><label for="tResumo">Resumo (aparece no cartão)</label><div class="input"><input id="tResumo" maxlength="255"></div></div>
          <div class="field"><label for="tYt">Link do vídeo no YouTube (não listado)</label><div class="input"><input id="tYt" placeholder="https://youtu.be/..."></div></div>
          <div class="field"><label for="tMin">Duração (min)</label><div class="input"><input id="tMin" type="number" min="1" value="5"></div></div>
        </div>
        <div class="field"><label for="tTexto">Texto do tutorial</label>
          <textarea id="tTexto" rows="12"></textarea>
          <p class="adm-note">Dicas: <code>## Título</code> · <code>- item</code> · <code>1. passo</code> · <code>**negrito**</code> · <code>&gt; dica em destaque</code></p>
        </div>
        <label class="check"><input type="checkbox" id="tAtivo" checked> Publicado</label>
        <div class="adm-actions">
          <button class="btn btn--gold btn--sm" type="submit">Salvar</button>
          <button class="btn btn--ghost btn--sm" type="button" data-fechar>Cancelar</button>
          <button class="btn btn--ghost btn--sm adm-del" type="button" id="tExcluir" hidden>Excluir</button>
        </div>
      </form>

      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>#</th><th>Título</th><th>Área</th><th>Vídeo</th><th>Min</th><th>Situação</th><th></th></tr></thead>
          <tbody id="listaTut"></tbody>
        </table>
      </div>
    </section>

    <!-- ========== Acessos ========== -->
    <section class="tab" id="tab-acessos" hidden>
      <div class="adm-bar"><label class="check" style="margin:0"><input type="checkbox" id="soSusp"> Só os suspeitos</label><button class="btn btn--ghost btn--sm" id="btnAtualizarAcessos" type="button">Atualizar</button></div>
      <p class="adm-note">Últimos 300 logins (guardados por 90 dias). Login de aparelho novo e bloqueios por senha errada aparecem como suspeitos e mandam um e-mail para o administrador 00.</p>
      <div class="table-wrap">
        <table class="tbl">
          <thead><tr><th>Quando</th><th>Quem</th><th>Resultado</th><th>IP</th><th>Navegador</th></tr></thead>
          <tbody id="listaAcessos"></tbody>
        </table>
      </div>
    </section>

    <!-- ========== Conta ========== -->
    <section class="tab" id="tab-conta" hidden>
      <form class="box adm-form adm-conta" id="formConta" novalidate>
        <h3>WhatsApp de suporte</h3>
        <p class="adm-note">Aparece para o funcionário em "Ficou com dúvida?" e em "Esqueci a senha" quando ele não tem e-mail cadastrado. <span id="soDono">Só o administrador 00 pode mudar.</span></p>
        <div class="field"><label for="cTel">WhatsApp (com DDD)</label><div class="input"><input id="cTel" inputmode="tel" placeholder="(41) 99999-9999"></div></div>
        <div class="adm-actions"><button class="btn btn--gold btn--sm" id="cSalvar" type="submit">Salvar</button></div>
      </form>
      <div class="box adm-form adm-conta">
        <h3>E-mail do código</h3>
        <p class="adm-note">É o e-mail que cada pessoa recebe quando clica em "Esqueci a senha". O teste vai para o e-mail da sua conta.</p>
        <div class="adm-actions"><a class="btn btn--ghost btn--sm" href="api.php?acao=previa_email" target="_blank" rel="noopener">Ver como fica</a><button class="btn btn--gold btn--sm" id="btnTesteEmail" type="button">Enviar e-mail de teste</button></div>
      </div>
    </section>
  </main>

  <script src="area.js?v=20261209d"></script>
  <script src="admin.js?v=20261209d"></script>
  <script src="../js/cookies.js?v=20261210j"></script>
  <script src="../js/vidro.js?v=3"></script>
</body>
</html>
