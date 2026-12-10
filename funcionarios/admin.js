/* Painel do administrador — usa o window.Sekron do area.js */
(function () {
  'use strict';
  var S = window.Sekron, api = S.api, esc = S.esc;
  function $(s) { return document.querySelector(s); }
  var D = { usuarios: [], tutoriais: [], areas: {} }, filtro = '';

  function aviso(msg, ok) {
    var a = $('#aviso');
    a.textContent = msg; a.className = 'alert ' + (ok ? 'alert--ok' : 'alert--error'); a.hidden = false;
    clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.hidden = true; }, ok ? 3500 : 8000);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function erro(j) { aviso((j && j.erro) || 'Algo deu errado.', false); }
  function cpfFmt(c) { return S.mascaraCpf(c); }
  function data(d) { if (!d) return '—'; var p = d.split(/[- :]/); return p[2] + '/' + p[1] + ' ' + p[3] + ':' + p[4]; }
  function opcoes(sel, val) { sel.innerHTML = Object.keys(D.areas).map(function (k) { return '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + esc(D.areas[k]) + '</option>'; }).join(''); }

  /* ---------- Início ---------- */
  S.iniciar().then(function (j) {
    if (!j.usuario) { location.href = './'; return; }
    if (j.usuario.trocar) { location.href = 'trocar-senha'; return; }
    if (!j.usuario.admin) { location.href = 'tutoriais'; return; }
    $('#userNome').textContent = j.usuario.nome;
    $('#userCargo').textContent = j.usuario.dono ? 'Administrador 00' : 'Administrador';
    $('#avatar').textContent = S.iniciais(j.usuario.nome);
    $('#sair').addEventListener('click', S.sair);
    carregar(); carregarAcessos();
  });

  function carregar() {
    return api('admin').then(function (j) {
      D = j; S.setAreas(j.areas);
      $('#nFunc').textContent = j.usuarios.length;
      $('#nTut').textContent = j.tutoriais.length;
      $('#impAreas').textContent = Object.keys(j.areas).map(function (k) { return j.areas[k]; }).join(', ');
      $('#cTel').value = S.telFmt(j.telefone);
      $('#cTel').disabled = !j.souDono; $('#cSalvar').hidden = !j.souDono; $('#soDono').hidden = j.souDono;
      listaFunc(); filtros(); listaTut();
    }, erro);
  }

  /* ---------- Abas ---------- */
  document.querySelector('.tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    this.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-on', c === b); });
    document.querySelectorAll('.tab').forEach(function (t) { t.hidden = t.id !== 'tab-' + b.dataset.tab; });
  });
  document.querySelectorAll('[data-fechar]').forEach(function (b) { b.addEventListener('click', function () { b.closest('form').hidden = true; }); });

  /* ---------- Funcionários ---------- */
  function listaFunc() {
    var q = $('#busca').value.trim().toLowerCase(), qd = S.digitos(q);
    var l = D.usuarios.filter(function (u) { return !q || u.nome.toLowerCase().indexOf(q) > -1 || (qd && u.cpf.indexOf(qd) > -1); });
    $('#listaFunc').innerHTML = l.length ? l.map(function (u) {
      var pct = u.total ? Math.round(u.feitos / u.total * 100) : 0;
      var sit = !u.ativo ? '<span class="tag tag--off">Desativado</span>'
        : u.bloqueado ? '<span class="tag tag--bad">Bloqueado</span>'
        : u.trocar_senha ? '<span class="tag tag--warn">1º acesso pendente</span>'
        : '<span class="tag tag--ok">Ativo</span>';
      var tag = u.dono ? ' <span class="tag tag--warn">Admin 00</span>' : u.admin ? ' <span class="tag tag--warn">Admin</span>' : '';
      var cont = [u.email ? esc(u.email) : '', u.telefone ? esc(S.telFmt(u.telefone)) : ''].filter(Boolean).join('<br>') || '—';
      return '<tr><td><strong>' + esc(u.nome) + '</strong>' + tag + (u.id === D.meuId ? ' <span class="tag tag--off">Você</span>' : '') + '</td>' +
        '<td class="mono">' + cpfFmt(u.cpf) + '</td><td>' + esc(D.areas[u.area] || u.area) + '</td><td class="contato">' + cont + '</td>' +
        '<td><div class="mini-bar"><span><i style="width:' + pct + '%"></i></span>' + u.feitos + '/' + u.total + '</div></td>' +
        '<td class="mono">' + data(u.ultimo_acesso) + '</td><td>' + sit + '</td>' +
        '<td class="acoes">' + (u.podeEditar ? '<button class="btn btn--ghost btn--sm" data-edit="' + u.id + '">Editar</button>' +
        '<button class="btn btn--ghost btn--sm" data-reset="' + u.id + '">Resetar senha</button>' : u.id === D.meuId ? '<a class="btn btn--ghost btn--sm" href="conta">Minha conta</a>' : '<span class="mono">protegido</span>') + '</td></tr>';
    }).join('') : '<tr><td colspan="8" class="vazio">Nenhum funcionário encontrado.</td></tr>';
  }
  $('#busca').addEventListener('input', listaFunc);

  function abrirFunc(u) {
    $('#formImp').hidden = true;
    var f = $('#formFunc'); f.hidden = false;
    $('#formFuncTitulo').textContent = u ? 'Editar funcionário' : 'Novo funcionário';
    $('#fId').value = u ? u.id : '';
    $('#fCpf').value = u ? cpfFmt(u.cpf) : ''; $('#fCpf').disabled = !!u;
    $('#fNome').value = u ? u.nome : '';
    opcoes($('#fArea'), u ? u.area : 'portaria');
    $('#fEmail').value = u ? u.email : '';
    $('#fTel').value = u ? S.telFmt(u.telefone) : '';
    $('#fAtivo').checked = u ? u.ativo : true;
    $('#fAtivoBox').hidden = !u;
    $('#fAdminBox').hidden = !D.souDono;
    $('#fAdmin').checked = u ? u.admin : false;
    $('#fNota').hidden = !!u;
    (u ? $('#fNome') : $('#fCpf')).focus();
  }
  $('#btnNovoFunc').addEventListener('click', function () { abrirFunc(null); });
  $('#fCpf').addEventListener('input', function () { this.value = S.mascaraCpf(this.value); });
  $('#formFunc').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = +$('#fId').value || 0;
    api('salvar_usuario', { id: id, cpf: S.digitos($('#fCpf').value), nome: $('#fNome').value, area: $('#fArea').value, email: $('#fEmail').value, telefone: $('#fTel').value, ativo: $('#fAtivo').checked, admin: $('#fAdmin').checked })
      .then(function () { $('#formFunc').hidden = true; aviso(id ? 'Funcionário atualizado.' : 'Funcionário cadastrado. A primeira senha é o CPF.', true); carregar(); }, erro);
  });
  $('#listaFunc').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.edit) abrirFunc(D.usuarios.filter(function (u) { return u.id === +b.dataset.edit; })[0]);
    if (b.dataset.reset) {
      if (b.dataset.confirma !== '1') { b.dataset.confirma = '1'; b.textContent = 'Confirmar?'; setTimeout(function () { b.dataset.confirma = ''; b.textContent = 'Resetar senha'; }, 4000); return; }
      api('resetar_senha', { id: +b.dataset.reset }).then(function () { aviso('Senha resetada: agora é o CPF, e a pessoa cria uma nova no próximo acesso.', true); carregar(); }, erro);
    }
  });

  $('#btnImportar').addEventListener('click', function () { $('#formFunc').hidden = true; $('#formImp').hidden = false; $('#impErros').innerHTML = ''; $('#impTexto').focus(); });
  $('#formImp').addEventListener('submit', function (e) {
    e.preventDefault();
    api('importar_usuarios', { texto: $('#impTexto').value }).then(function (j) {
      $('#impErros').innerHTML = j.erros.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
      aviso(j.importados + ' funcionário' + (j.importados === 1 ? '' : 's') + ' importado' + (j.importados === 1 ? '' : 's') + (j.erros.length ? '. Veja as linhas com problema abaixo.' : '.'), j.importados > 0);
      if (!j.erros.length) { $('#impTexto').value = ''; $('#formImp').hidden = true; }
      carregar();
    }, erro);
  });

  /* ---------- Tutoriais ---------- */
  var areaTut = '';
  function filtros() {
    $('#filtroArea').innerHTML = '<button class="chip' + (!areaTut ? ' is-on' : '') + '" data-a="">Todas</button>' + Object.keys(D.areas).map(function (k) {
      return '<button class="chip' + (areaTut === k ? ' is-on' : '') + '" data-a="' + k + '">' + esc(D.areas[k]) + '</button>';
    }).join('');
  }
  $('#filtroArea').addEventListener('click', function (e) { var b = e.target.closest('[data-a]'); if (!b) return; areaTut = b.dataset.a; filtros(); listaTut(); });
  function listaTut() {
    var l = D.tutoriais.filter(function (t) { return !areaTut || t.area === areaTut; });
    $('#listaTut').innerHTML = l.length ? l.map(function (t) {
      return '<tr><td class="mono">' + t.ordem + '</td><td><strong>' + esc(t.titulo) + '</strong></td><td>' + esc(D.areas[t.area] || t.area) + '</td>' +
        '<td>' + (t.youtube ? '<a class="mono" href="https://youtu.be/' + esc(t.youtube) + '" target="_blank" rel="noopener">▶ ' + esc(t.youtube) + '</a>' : '<span class="mono">—</span>') + '</td>' +
        '<td class="mono">' + t.minutos + '</td><td>' + (t.ativo ? '<span class="tag tag--ok">Publicado</span>' : '<span class="tag tag--off">Oculto</span>') + '</td>' +
        '<td class="acoes"><button class="btn btn--ghost btn--sm" data-tedit="' + t.id + '">Editar</button></td></tr>';
    }).join('') : '<tr><td colspan="7" class="vazio">Nenhum tutorial nesta área.</td></tr>';
  }
  function abrirTut(t) {
    var f = $('#formTut'); f.hidden = false;
    $('#formTutTitulo').textContent = t ? 'Editar tutorial' : 'Novo tutorial';
    $('#tId').value = t ? t.id : '';
    $('#tTitulo').value = t ? t.titulo : '';
    opcoes($('#tArea'), t ? t.area : (areaTut || 'geral'));
    var prox = D.tutoriais.filter(function (x) { return x.area === $('#tArea').value; }).length + 1;
    $('#tOrdem').value = t ? t.ordem : prox;
    $('#tResumo').value = t ? t.resumo : '';
    $('#tYt').value = t && t.youtube ? 'https://youtu.be/' + t.youtube : '';
    $('#tMin').value = t ? t.minutos : 5;
    $('#tTexto').value = t ? t.texto : '';
    $('#tAtivo').checked = t ? t.ativo : true;
    $('#tExcluir').hidden = !t;
    f.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#tTitulo').focus({ preventScroll: true });
  }
  $('#btnNovoTut').addEventListener('click', function () { abrirTut(null); });
  $('#listaTut').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tedit]'); if (!b) return;
    abrirTut(D.tutoriais.filter(function (t) { return t.id === +b.dataset.tedit; })[0]);
  });
  $('#formTut').addEventListener('submit', function (e) {
    e.preventDefault();
    var id = +$('#tId').value || 0;
    api('salvar_tutorial', { id: id, titulo: $('#tTitulo').value, area: $('#tArea').value, ordem: +$('#tOrdem').value, resumo: $('#tResumo').value,
      youtube: $('#tYt').value, minutos: +$('#tMin').value, texto: $('#tTexto').value, ativo: $('#tAtivo').checked })
      .then(function () { $('#formTut').hidden = true; aviso('Tutorial salvo.', true); carregar(); }, erro);
  });
  $('#tExcluir').addEventListener('click', function () {
    var b = this;
    if (b.dataset.confirma !== '1') { b.dataset.confirma = '1'; b.textContent = 'Clique de novo para excluir'; setTimeout(function () { b.dataset.confirma = ''; b.textContent = 'Excluir'; }, 4000); return; }
    api('excluir_tutorial', { id: +$('#tId').value }).then(function () { $('#formTut').hidden = true; aviso('Tutorial excluído.', true); carregar(); }, erro);
  });

  /* ---------- Acessos ---------- */
  var ACESSOS = [];
  var RES = { ok: ['Entrou', 'tag--ok'], senha_errada: ['Senha errada', 'tag--warn'], cpf_desconhecido: ['CPF não cadastrado', 'tag--warn'], bloqueado: ['Bloqueado', 'tag--bad'], provisoria_vencida: ['Senha provisória vencida', 'tag--off'], senha_redefinida: ['Senha redefinida', 'tag--off'], email_confirmado: ['E-mail confirmado', 'tag--ok'] };
  function navCurto(ua) {
    var b = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Outro';
    var s = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
    return b + (s ? ' · ' + s : '');
  }
  function carregarAcessos() {
    return api('acessos').then(function (j) { ACESSOS = j.acessos; listaAcessos(); }, erro);
  }
  function listaAcessos() {
    var so = $('#soSusp').checked, l = ACESSOS.filter(function (a) { return !so || a.suspeito; });
    var n = ACESSOS.filter(function (a) { return a.suspeito; }).length;
    $('#nSusp').textContent = n ? n + ' ⚠' : '';
    $('#listaAcessos').innerHTML = l.length ? l.map(function (a) {
      var r = RES[a.resultado] || [a.resultado, 'tag--off'];
      return '<tr' + (a.suspeito ? ' class="is-susp"' : '') + '><td class="mono">' + data(a.criado_em) + '</td>' +
        '<td>' + (a.nome ? '<strong>' + esc(a.nome) + '</strong>' : '<span class="mono">' + esc(a.cpf || '—') + '</span>') +
        (a.motivo ? '<div class="contato">⚠ ' + esc(a.motivo) + '</div>' : '') + '</td>' +
        '<td><span class="tag ' + r[1] + '">' + esc(r[0]) + '</span></td><td class="mono">' + esc(a.ip) + '</td>' +
        '<td class="contato" title="' + esc(a.navegador) + '">' + esc(navCurto(a.navegador)) + '</td></tr>';
    }).join('') : '<tr><td colspan="5" class="vazio">Nenhum acesso registrado.</td></tr>';
  }
  $('#soSusp').addEventListener('change', listaAcessos);
  $('#btnAtualizarAcessos').addEventListener('click', carregarAcessos);

  /* ---------- Conta ---------- */
  $('#btnTesteEmail').addEventListener('click', function () {
    var b = this; b.disabled = true;
    api('teste_envio', {}).then(function (j) { b.disabled = false; aviso(j.msg, true); }, function (j) { b.disabled = false; erro(j); });
  });
  $('#formConta').addEventListener('submit', function (e) {
    e.preventDefault();
    api('salvar_config', { telefone: $('#cTel').value }).then(function () { aviso('WhatsApp de suporte salvo.', true); carregar(); }, erro);
  });
})();
