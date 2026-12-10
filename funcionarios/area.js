/* Área do funcionário — conversa com api.php (PHP + MySQL). */
(function () {
  'use strict';

  /* ---------- Servidor ---------- */
  var CSRF = '';
  var AREAS = {};
  function api(acao, dados, qs) {
    var url = 'api.php?acao=' + acao + (qs || '');
    var op = { credentials: 'same-origin', headers: {} };
    if (dados) {
      op.method = 'POST';
      op.headers['Content-Type'] = 'application/json';
      op.headers['X-CSRF'] = CSRF;
      op.body = JSON.stringify(dados);
    }
    return fetch(url, op).then(function (r) {
      return r.json().catch(function () { return { erro: 'Servidor indisponível. Tente de novo.' }; }).then(function (j) {
        if (j.csrf) CSRF = j.csrf;
        if (r.status === 419 && dados && !op.__retry) { op.__retry = 1; op.headers['X-CSRF'] = CSRF; return api(acao, dados, qs); }
        if (r.status === 401 && j.login) { location.href = './'; throw j; }
        if (r.status === 403 && j.trocar) { location.href = 'trocar-senha'; throw j; }
        if (!r.ok) throw j;
        return j;
      });
    }, function () { throw { erro: 'Sem conexão com o servidor.' }; });
  }
  function iniciar() { return api('sessao'); }
  function sair() { api('sair', {}).then(function () { location.href = './'; }, function () { location.href = './'; }); }
  function zap(tel) { return tel ? 'https://wa.me/' + tel : ''; }

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function areaNome(id) { return AREAS[id] || ''; }
  function iniciais(nome) { return nome.split(/\s+/).slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase(); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var IC = {
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0V4z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/></svg>'
  };

  /* ---------- CPF ---------- */
  function digitos(s) { return String(s).replace(/\D/g, ''); }
  function mascaraCpf(v) {
    var d = digitos(v).slice(0, 11);
    return d.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
  }
  function cpfValido(c) {
    c = digitos(c);
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    for (var t = 9; t < 11; t++) {
      var s = 0;
      for (var i = 0; i < t; i++) s += +c[i] * (t + 1 - i);
      if (+c[t] !== ((10 * s) % 11) % 10) return false;
    }
    return true;
  }

  function olho(btn, input) {
    btn.addEventListener('click', function () {
      var show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? 'Esconder senha' : 'Mostrar senha');
      btn.innerHTML = show
        ? '<svg viewBox="0 0 24 24"><path d="M3 3l18 18"/><path d="M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 9 6 9 6a16 16 0 0 1-2.6 3.2M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6c1.6 0 3-.4 4.3-1.1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    });
  }

  /* Depois do login: senha nova (1º acesso) e depois o e-mail confirmado */
  function destino(u) { return u.trocar ? 'trocar-senha' : (!u.emailOk ? 'trocar-senha?email=1' : 'tutoriais'); }

  /* ---------- Login ---------- */
  function paginaLogin() {
    var form = $('#loginForm'), user = $('#cpf'), pass = $('#senha'), err = $('#loginErro');
    var rec = $('#recForm'), recCpf = $('#recCpf'), recErr = $('#recErro'), recBtn = $('#recBtn'), modo = 'cpf';
    olho($('#olho'), pass);
    iniciar().then(function (j) {
      if (j.usuario) location.href = destino(j.usuario);
    }, function (j) { erro(j.erro || 'Servidor indisponível.'); });

    /* Login novo (React): o vigilante. A tela antiga fica para o "Esqueci a senha" e de reserva se o React não carregar. */
    var vig = $('#vigilante'), auth = $('.auth');
    if (vig && window.SekronReact) {
      auth.hidden = true; vig.hidden = false;
      window.SekronReact.montarLogin(vig, {
        api: api, destino: destino,
        esqueci: function (cpf) {
          vig.hidden = true; auth.hidden = false;
          user.value = mascaraCpf(cpf || ''); mostrarRec(true); window.scrollTo(0, 0);
        }
      });
      $('#recVoltar').addEventListener('click', function () { auth.hidden = true; vig.hidden = false; });
    }

    function erro(msg) { err.textContent = msg; err.hidden = false; user.classList.add('is-error'); }
    function mask(inp) {
      inp.addEventListener('input', function () {
        if (/^[\d.\-\s]*$/.test(inp.value)) inp.value = mascaraCpf(inp.value);
        inp.classList.remove('is-error'); err.hidden = true; recErr.hidden = true;
      });
    }
    mask(user); mask(recCpf);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = user.value.trim(), s = pass.value, btn = form.querySelector('[type=submit]');
      if (!cpfValido(u)) return erro('Confira o CPF digitado.');
      if (!s) return erro('Digite a sua senha.');
      btn.disabled = true;
      api('login', { cpf: digitos(u), senha: s }).then(function (j) {
        location.href = destino(j.usuario);
      }, function (j) { btn.disabled = false; pass.value = ''; erro(j.erro || 'Não foi possível entrar.'); });
    });

    /* Esqueci a senha */
    function mostrarRec(on) {
      form.hidden = on; rec.hidden = !on;
      if (on) { recCpf.value = user.value; modo = 'cpf'; $('#recCodigo').hidden = true; recBtn.textContent = 'Continuar'; $('#recSub').textContent = 'Digite o seu CPF.'; recCpf.focus(); }
    }
    function recErro(msg) { recErr.textContent = msg; recErr.hidden = false; }
    $('#esqueci').addEventListener('click', function () { mostrarRec(true); });
    $('#recVoltar').addEventListener('click', function () { mostrarRec(false); });
    rec.addEventListener('submit', function (e) {
      e.preventDefault();
      recErr.hidden = true;
      if (!cpfValido(recCpf.value)) return recErro('Confira o CPF digitado.');
      recBtn.disabled = true;
      if (modo === 'cpf') {
        api('esqueci', { cpf: digitos(recCpf.value) }).then(function (j) {
          recBtn.disabled = false;
          if (j.tipo === 'email') {
            modo = 'codigo';
            $('#recSub').textContent = j.enviado ? 'Enviamos um código para ' + j.email + '. Ele vale por 15 minutos.' : 'Não conseguimos enviar o e-mail agora. Tente de novo em instantes.';
            $('#recCodigo').hidden = !j.enviado; recBtn.textContent = j.enviado ? 'Salvar nova senha' : 'Tentar de novo';
            if (!j.enviado) modo = 'cpf';
          } else {
            $('#recSub').innerHTML = j.telefone
              ? 'Fale com o administrador pelo WhatsApp para redefinir a sua senha. Depois, entre com o seu CPF como senha e crie uma nova.'
              : 'Peça ao seu supervisor ou ao RH para redefinir a sua senha.';
            if (j.telefone) { recBtn.outerHTML = '<a class="btn btn--gold btn--lg btn--block" href="' + zap(j.telefone) + '?text=' + encodeURIComponent('Olá! Esqueci a minha senha da área do funcionário.') + '" target="_blank" rel="noopener">Chamar no WhatsApp</a>'; }
            else recBtn.hidden = true;
          }
        }, function (j) { recBtn.disabled = false; recErro(j.erro || 'Tente de novo.'); });
      } else {
        api('redefinir', { cpf: digitos(recCpf.value), codigo: $('#codigo').value, nova: $('#recNova').value }).then(function () {
          mostrarRec(false); pass.value = ''; err.hidden = true;
          var ok = document.createElement('p'); ok.className = 'alert alert--ok'; ok.textContent = 'Senha nova salva. Entre com ela.';
          form.insertBefore(ok, err);
        }, function (j) { recBtn.disabled = false; recErro(j.erro || 'Tente de novo.'); });
      }
    });
  }

  /* ---------- Troca de senha ---------- */
  function paginaTrocar() {
    var nova = $('#nova'), conf = $('#confirma'), btn = $('#salvar'), bar = $('#meter'), err = $('#trocaErro'), cpf = '', voluntaria = false;
    olho($('#olho1'), nova); olho($('#olho2'), conf);
    iniciar().then(function (j) {
      var s = j.usuario;
      if (!s) { location.href = './'; return; }
      cpf = s.cpf; voluntaria = !s.trocar;
      if (!s.trocar && /[?&]email=1/.test(location.search) && !s.emailOk) return etapaEmail(s);
      $('#nomeTroca').textContent = s.nome.split(' ')[0];
      if (voluntaria) {
        $('#campoAtual').hidden = false;
        $('.form-card .kicker').textContent = 'Minha conta';
        $('.form-card h2').textContent = 'Trocar a senha';
        $('.form-card .sub').textContent = 'Digite a senha atual e escolha uma nova.';
        btn.textContent = 'Salvar nova senha';
      }
      checar();
    });
    function checar() {
      var v = nova.value, r = {
        tam: v.length >= 8,
        mix: /[a-z]/i.test(v) && /\d/.test(v),
        cpf: v.length > 0 && (!cpf || digitos(v).indexOf(cpf) === -1),
        igual: v.length > 0 && v === conf.value
      };
      Object.keys(r).forEach(function (k) { $('[data-rule="' + k + '"]').classList.toggle('ok', r[k]); });
      var pts = (r.tam ? 1 : 0) + (r.mix ? 1 : 0) + (v.length >= 12 ? 1 : 0) + (/[^a-z0-9]/i.test(v) ? 1 : 0);
      bar.style.width = (v ? Math.max(12, pts * 25) : 0) + '%';
      bar.style.background = pts >= 3 ? '#1f9d5c' : pts === 2 ? '#fabe21' : '#d8402f';
      btn.disabled = !(r.tam && r.mix && r.cpf && r.igual);
    }
    nova.addEventListener('input', checar); conf.addEventListener('input', checar);
    $('#trocaForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true; err.hidden = true;
      api('trocar_senha', { nova: nova.value, atual: voluntaria ? $('#atual').value : undefined }).then(function () {
        if (voluntaria) { location.href = 'tutoriais?senha=ok'; return; }
        iniciar().then(function (j) { if (j.usuario && !j.usuario.emailOk) etapaEmail(j.usuario); else location.href = 'tutoriais?senha=ok'; });
      }, function (j) { btn.disabled = false; err.textContent = j.erro || 'Não foi possível salvar.'; err.hidden = false; });
    });
  }

  /* 1º acesso, etapa 2: cadastrar o e-mail e confirmar com o código que chega nele */
  function etapaEmail(s) {
    $('#trocaForm').hidden = true;
    var f = $('#emailForm'), em = $('#eEmail'), cod = $('#eCodigo'), err = $('#emailErro'), ok = $('#emailOk'), btn = $('#eEnviar'), btnC = $('#eConfirmar');
    f.hidden = false; em.value = s.email || ''; em.focus();
    function erro(m) { ok.hidden = true; err.textContent = m; err.hidden = false; }
    // devolve uma Promise: o botão de confete comemora quando ela resolve e treme quando ela falha
    function enviar() {
      var v = em.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { erro('Digite um e-mail válido.'); em.focus(); return Promise.reject(); }
      err.hidden = true;
      return api('email_enviar', { email: v }).then(function (j) {
        if (!j.enviado) { erro('Não consegui enviar o e-mail agora. Confira o endereço ou tente mais tarde.'); $('#ePular').hidden = false; throw j; }
        ok.textContent = 'Enviamos um código de 6 números para ' + j.email + '. Veja também a caixa de spam.'; ok.hidden = false;
        $('#eEtapaCodigo').hidden = false; if (cEnviar) cEnviar.rotulo('Reenviar código'); else btn.textContent = 'Reenviar código';
        setTimeout(function () { cod.focus(); }, 400);
      }, function (j) { erro(j.erro || 'Não foi possível enviar.'); throw j; });
    }
    function confirmar() {
      err.hidden = true;
      return api('email_confirmar', { codigo: cod.value }).then(function () {
        setTimeout(function () { location.href = 'tutoriais?senha=ok'; }, 1600); // tempo do confete
      }, function (j) { erro(j.erro || 'Código incorreto.'); throw j; });
    }
    var cEnviar = null, cConfirmar = null;
    if (window.SekronReact) {
      cEnviar = window.SekronReact.montarConfete(btn, { acao: enviar, enviado: 'Código enviado', fantasma: true });
      cConfirmar = window.SekronReact.montarConfete(btnC, { acao: confirmar, enviado: 'E-mail confirmado' });
      cConfirmar.travar(true);
    } else {
      btn.addEventListener('click', function () { btn.disabled = true; enviar().then(function () { btn.disabled = false; }, function () { btn.disabled = false; }); });
    }
    em.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      var b = cEnviar ? cEnviar.caixa.querySelector('button') : btn; if (b) b.click();
    });
    cod.addEventListener('input', function () {
      cod.value = digitos(cod.value).slice(0, 6);
      if (cConfirmar) cConfirmar.travar(cod.value.length !== 6); else btnC.disabled = cod.value.length !== 6;
    });
    cod.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !cConfirmar) return;
      e.preventDefault();
      if (cod.value.length === 6) { var b = cConfirmar.caixa.querySelector('button'); if (b) b.click(); }
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cConfirmar) { if (cod.value.length === 6) { var b = cConfirmar.caixa.querySelector('button'); if (b) b.click(); } return; }
      if (btnC.disabled) return;
      btnC.disabled = true;
      confirmar().then(null, function () { btnC.disabled = false; });
    });
  }

  /* ---------- Topo comum ---------- */
  function topo(j) {
    var s = j.usuario;
    AREAS = j.areas || AREAS;
    $('#userNome').textContent = s.nome;
    $('#userArea').textContent = s.dono ? 'Administrador 00' : s.admin ? 'Administrador' : s.areaNome;
    $('#avatar').textContent = iniciais(s.nome);
    $('#painelLink').hidden = !s.admin;
    var b = $('#sair'); if (!b.__ok) { b.__ok = 1; b.addEventListener('click', sair); }
    return s;
  }
  function falha(j) {
    if (!j || !j.erro) return;
    var m = document.querySelector('main') || document.body;
    m.innerHTML = '<div class="container" style="padding:80px 0;text-align:center"><p class="alert alert--error">' + esc(j.erro) + '</p><p><a class="btn btn--ghost" href="tutoriais">Voltar à trilha</a></p></div>';
  }

  function meta(t) {
    return '<div class="meta"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' + t.min + ' min</span>' +
      '<span><svg viewBox="0 0 24 24">' + (t.video ? '<path d="M7 4.5v15l13-7.5z"/>' : '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>') + '</svg>' + (t.video ? 'Vídeo + texto' : 'Leitura') + '</span></div>';
  }

  /* Brilho que segue o mouse nos cartões (igual aos cartões de serviço do site) */
  function brilho(root) {
    root.addEventListener('pointermove', function (e) {
      var c = e.target.closest('.step-card'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  /* ---------- Início: a trilha ---------- */
  function paginaLista() {
    var TRILHA_KEY = 'sekron_func_trilha';
    var area = sessionStorage.getItem(TRILHA_KEY) || '';
    var s = null, lista = [];
    if (/senha=ok/.test(location.search)) { $('#senhaOk').hidden = false; history.replaceState(null, '', 'tutoriais'); }
    brilho($('#path'));

    function carregar() {
      return api('trilha', null, area ? '&area=' + encodeURIComponent(area) : '').then(function (j) {
        var primeira = !s;
        s = topo(j); area = j.area; lista = j.tutoriais;
        if (primeira) montarTopo();
        render();
      }, falha);
    }

    function montarTopo() {
      $('#ola').textContent = 'Olá, ' + s.nome.split(' ')[0] + '.';
      if (!s.admin) return;
      $('#pathFoot').hidden = false;
      $('#reiniciar').addEventListener('click', function () { api('reiniciar', {}).then(carregar); });
      var sw = $('#trackSwitch');
      sw.hidden = false;
      sw.innerHTML = '<span>Ver trilha de</span>' + Object.keys(AREAS).map(function (id) {
        return '<button class="chip' + (id === area ? ' is-on' : '') + '" data-area="' + id + '">' + esc(AREAS[id]) + '</button>';
      }).join('');
      sw.addEventListener('click', function (e) {
        var b = e.target.closest('.chip'); if (!b) return;
        area = b.dataset.area; sessionStorage.setItem(TRILHA_KEY, area);
        sw.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-on', c === b); });
        carregar();
      });
    }

    function render() {
      var est = lista.map(function (t) { return t.estado; });
      var feitos = est.filter(function (x) { return x === 'done'; }).length, total = lista.length;
      var pct = total ? Math.round(feitos / total * 100) : 0;
      var atual = est.indexOf('current');

      $('#trilhaNome').textContent = areaNome(area);
      $('#pct').textContent = pct + '%';
      var C = 2 * Math.PI * 40;
      $('#ringFg').style.strokeDasharray = C;
      requestAnimationFrame(function () { $('#ringFg').style.strokeDashoffset = C * (1 - pct / 100); });
      if (!total) {
        $('#progStep').textContent = 'Nenhum tutorial ainda';
        $('#progSub').textContent = 'Os tutoriais da sua área vão aparecer aqui.';
        $('#progBtn').hidden = true;
      } else if (atual > -1) {
        $('#progStep').textContent = 'Etapa ' + (atual + 1) + ' de ' + total;
        $('#progSub').textContent = feitos + ' concluída' + (feitos === 1 ? '' : 's') + ' · faltam ' + (total - feitos);
        $('#progBtn').href = 'tutorial?id=' + lista[atual].id;
        $('#progBtn').firstChild.textContent = feitos ? 'Continuar trilha ' : 'Começar trilha ';
        $('#progBtn').hidden = false;
      } else {
        $('#progStep').textContent = 'Trilha concluída!';
        $('#progSub').textContent = 'Você concluiu as ' + total + ' etapas.';
        $('#progBtn').hidden = true;
      }

      var html = '<div class="path-line"><span id="pathFill"></span></div>';
      html += lista.map(function (t, i) {
        var st = est[i], lado = i % 2 ? 'right' : 'left';
        var aberto = st !== 'locked' || s.admin;
        var badge = st === 'done' ? '<span class="badge badge--done">' + IC.check + 'Concluído</span>'
          : st === 'current' ? '<span class="badge badge--now">Você está aqui</span>'
          : '<span class="badge badge--lock">' + IC.lock + 'Bloqueado</span>';
        var corpo = '<div class="step-head"><span class="step-idx">Etapa ' + pad(i + 1) + ' · ' + areaNome(t.area) + '</span>' + badge + '</div>' +
          '<h3>' + esc(t.titulo) + '</h3><p>' + esc(t.resumo) + '</p>' + meta(t) +
          (st === 'current' ? '<span class="step-cta">' + (feitos ? 'Continuar' : 'Começar') + IC.arrow + '</span>' : '') +
          (st === 'done' ? '<span class="step-cta">Rever' + IC.arrow + '</span>' : '');
        var card = !aberto
          ? '<div class="step-card" title="Conclua a etapa anterior para liberar">' + corpo + '</div>'
          : '<a class="step-card" href="tutorial?id=' + t.id + '">' + corpo + '</a>';
        var node = '<span class="step-node">' + (st === 'done' ? IC.check : st === 'locked' ? IC.lock : (i + 1)) + '</span>';
        return '<li class="step ' + lado + ' is-' + st + '">' + node + card + '</li>';
      }).join('');
      var fim = total && atual === -1;
      html += '<li class="step step--goal' + (fim ? ' is-done' : '') + '"><span class="step-node">' + IC.trophy + '</span>' +
        '<div class="goal-card"><h3>' + (fim ? 'Trilha concluída!' : 'Fim da trilha') + '</h3><p>' +
        (fim ? 'Parabéns! Você está pronto para o posto.' : 'Conclua todas as etapas para terminar a trilha de ' + areaNome(area) + '.') + '</p></div></li>';
      $('#path').innerHTML = html;

      // Linha dourada até a etapa atual
      requestAnimationFrame(function () {
        var nodes = $('#path').querySelectorAll('.step-node');
        var line = $('#path .path-line');
        var alvo = nodes[atual > -1 ? atual : nodes.length - 1];
        var top = line.getBoundingClientRect().top;
        var r = alvo.getBoundingClientRect();
        setTimeout(function () { $('#pathFill').style.height = Math.max(0, r.top + r.height / 2 - top) + 'px'; }, 60);
      });
    }
    carregar();
    window.addEventListener('resize', function () { clearTimeout(window.__rt); window.__rt = setTimeout(function () { if (s) render(); }, 200); });
  }

  /* ---------- Texto simples -> HTML ---------- */
  function renderTexto(txt) {
    var out = '', lista = null, par = [];
    function inl(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
    function fp() { if (par.length) { out += '<p>' + par.map(inl).join('<br>') + '</p>'; par = []; } }
    function fl() { if (lista) { out += '</' + lista + '>'; lista = null; } }
    String(txt || '').split('\n').forEach(function (l) {
      var t = l.trim(), m;
      if (!t) { fp(); fl(); return; }
      if ((m = t.match(/^##\s+(.+)/))) { fp(); fl(); out += '<h2>' + inl(m[1]) + '</h2>'; }
      else if ((m = t.match(/^>\s+(.+)/))) { fp(); fl(); out += '<div class="callout">💡 <span>' + inl(m[1]) + '</span></div>'; }
      else if ((m = t.match(/^[-•]\s+(.+)/))) { fp(); if (lista !== 'ul') { fl(); out += '<ul>'; lista = 'ul'; } out += '<li>' + inl(m[1]) + '</li>'; }
      else if ((m = t.match(/^\d+[.)]\s+(.+)/))) { fp(); if (lista !== 'ol') { fl(); out += '<ol>'; lista = 'ol'; } out += '<li>' + inl(m[1]) + '</li>'; }
      else { fl(); par.push(t); }
    });
    fp(); fl();
    return out;
  }
  window.SekronTexto = renderTexto;

  /* ---------- Página do tutorial ---------- */
  function paginaTutorial() {
    var id = +(new URLSearchParams(location.search).get('id')) || 0;
    var area = sessionStorage.getItem('sekron_func_trilha') || '';
    var montado = false;

    function carregar() {
      return api('tutorial', null, '&id=' + id + (area ? '&area=' + encodeURIComponent(area) : '')).then(montar, falha);
    }

    function montar(j) {
      var s = topo(j), lista = j.trilha, i = j.pos, t = j.tutorial || lista[i];
      area = j.area;
      if (j.telefone) $('#helpZap').href = zap(j.telefone); else $('#helpZap').hidden = true;
      document.title = t.titulo + ' | Área do funcionário';
      $('#crumbArea').textContent = 'Trilha ' + areaNome(area);
      $('#crumbTitulo').textContent = t.titulo;

      var est = lista.map(function (x) { return x.estado; }), feitos = est.filter(function (x) { return x === 'done'; }).length;
      $('#trilhaTitulo').textContent = 'Trilha: ' + areaNome(area);
      $('#trilhaInfo').textContent = feitos + ' de ' + lista.length + ' etapas concluídas';
      $('#trilhaBar').style.width = (lista.length ? Math.round(feitos / lista.length * 100) : 0) + '%';
      $('#trilha').innerHTML = lista.map(function (x, n) {
        var st = est[n], cls = 'is-' + st + (x.id === t.id ? ' is-current' : '');
        var num = '<span class="n">' + (st === 'done' ? IC.check : st === 'locked' ? IC.lock : n + 1) + '</span>';
        return st === 'locked' && !s.admin ? '<div class="' + cls + '">' + num + '<span>' + esc(x.titulo) + '</span></div>'
          : '<a class="' + cls + '" href="tutorial?id=' + x.id + '">' + num + '<span>' + esc(x.titulo) + '</span></a>';
      }).join('');

      if (j.bloqueado) {
        var atual = est.indexOf('current');
        $('#aula').hidden = true;
        $('#bloqueado').hidden = false;
        $('#bloqTexto').textContent = 'Esta é a etapa ' + (i + 1) + ' da trilha. Conclua a etapa ' + (atual + 1) + ' (' + lista[atual].titulo + ') para liberar.';
        $('#bloqBtn').href = 'tutorial?id=' + lista[atual].id;
        return;
      }

      if (!montado) {
        montado = true;
        $('#etapa').textContent = 'Etapa ' + pad(i + 1) + ' de ' + pad(lista.length) + ' · ' + areaNome(t.area);
        $('#titulo').textContent = t.titulo;
        $('#lead').textContent = t.resumo;
        $('#meta').innerHTML = meta(t);
        $('#conteudo').innerHTML = renderTexto(t.texto);
        if (t.youtube) {
          $('#video').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(t.youtube) + '?rel=0&modestbranding=1" title="' + esc(t.titulo) + '" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        } else $('#video').hidden = true;
        $('#concluir').addEventListener('click', function () {
          if (t.estado === 'done') return;
          this.disabled = true;
          api('concluir', { id: t.id }).then(function () {
            var prox = lista[i + 1];
            var u = $('#unlock');
            u.innerHTML = prox
              ? '<span><strong>Etapa ' + (i + 2) + ' liberada!</strong> ' + esc(prox.titulo) + '</span><a class="btn btn--gold btn--sm" href="tutorial?id=' + prox.id + '">Ir para a próxima ' + IC.arrow + '</a>'
              : '<span><strong>Trilha concluída!</strong> Você terminou todas as etapas.</span><a class="btn btn--gold btn--sm" href="tutoriais">Ver a trilha ' + IC.arrow + '</a>';
            u.classList.add('is-on');
            return carregar();
          }, function (e) { $('#concluir').disabled = false; alertar(e.erro); });
        });
      }

      var prox = lista[i + 1], on = t.estado === 'done', btn = $('#concluir');
      btn.classList.toggle('is-done', on);
      btn.classList.toggle('btn--gold', !on);
      btn.disabled = false;
      btn.innerHTML = on ? IC.check.replace('<svg', '<svg style="transform:none"') + ' Etapa concluída' : 'Concluir etapa ' + (i + 1);
      $('#prox').innerHTML = on
        ? (prox ? '<a class="btn btn--ghost" href="tutorial?id=' + prox.id + '">Próxima etapa ' + IC.arrow + '</a>' : '<a class="btn btn--ghost" href="tutoriais">Ver a trilha ' + IC.arrow + '</a>')
        : '<a class="btn btn--ghost" href="tutoriais">Voltar à trilha</a>';
    }
    function alertar(msg) { var u = $('#unlock'); u.innerHTML = '<span>' + esc(msg || 'Não foi possível concluir.') + '</span>'; u.classList.add('is-on'); }
    carregar();
  }

  /* ---------- Minha conta ---------- */
  function telFmt(t) {
    t = digitos(t || '').replace(/^55(?=\d{10,11}$)/, '');
    return t.length === 11 ? '(' + t.slice(0, 2) + ') ' + t.slice(2, 7) + '-' + t.slice(7)
      : t.length === 10 ? '(' + t.slice(0, 2) + ') ' + t.slice(2, 6) + '-' + t.slice(6) : t;
  }
  function paginaConta() {
    var av = $('#aviso');
    function aviso(m, ok) { av.textContent = m; av.className = 'alert ' + (ok ? 'alert--ok' : 'alert--error'); av.hidden = false; }
    iniciar().then(function (j) {
      if (!j.usuario) { location.href = './'; return; }
      if (j.usuario.trocar) { location.href = 'trocar-senha'; return; }
      var s = topo(j);
      $('#mNome').textContent = s.nome;
      $('#mCpf').textContent = mascaraCpf(s.cpf);
      $('#mArea').textContent = s.dono ? 'Administrador 00' : s.admin ? 'Administrador' : s.areaNome;
      $('#mEmail').value = s.email; $('#mTel').value = telFmt(s.telefone);
    });
    $('#mTel').addEventListener('blur', function () { this.value = telFmt(this.value); });
    $('#formMinha').addEventListener('submit', function (e) {
      e.preventDefault();
      if (!$('#mSenha').value) return aviso('Digite a sua senha atual para confirmar.');
      api('minha_conta', { email: $('#mEmail').value, telefone: $('#mTel').value, senha: $('#mSenha').value }).then(function () {
        $('#mSenha').value = ''; aviso('Dados salvos.', true);
      }, function (j) { aviso(j.erro || 'Não foi possível salvar.'); });
    });
  }

  window.Sekron = { api: api, iniciar: iniciar, sair: sair, esc: esc, digitos: digitos, mascaraCpf: mascaraCpf, cpfValido: cpfValido, iniciais: iniciais, telFmt: telFmt, setAreas: function (a) { AREAS = a; } };

  var p = document.body.dataset.page;
  if (p === 'login') paginaLogin();
  else if (p === 'trocar') paginaTrocar();
  else if (p === 'lista') paginaLista();
  else if (p === 'tutorial') paginaTutorial();
  else if (p === 'conta') paginaConta();
})();
