/* Área do funcionário — PRÉVIA VISUAL (dados de exemplo, sem servidor).
   Na versão final, login, progresso e tutoriais vêm do PHP + MySQL. */
(function () {
  'use strict';

  /* ---------- Dados de exemplo ---------- */
  var AREAS = [
    { id: 'portaria', nome: 'Portaria' },
    { id: 'vigilancia', nome: 'Vigilância' },
    { id: 'limpeza', nome: 'Limpeza' },
    { id: 'monitoramento', nome: 'Monitoramento' },
    { id: 'geral', nome: 'Geral' }
  ];

  var ICONS = {
    portaria: '<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/><path d="M9 10h.01M15 10h.01"/>',
    vigilancia: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
    limpeza: '<path d="M14 3l-4 9"/><path d="M6 12h10l2 9H4l2-9z"/><path d="M9 16v5M13 16v5"/>',
    monitoramento: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/><circle cx="12" cy="10" r="2.5"/>',
    geral: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'
  };

  var TUTORIAIS = [
    { id: 1, area: 'geral', titulo: 'Primeiros passos na Sekron', resumo: 'Boas-vindas, quem procurar e como funciona o seu dia a dia.', video: true, min: 6,
      texto: '## Bem-vindo ao time\nEste é o primeiro tutorial da sua trilha. Assista ao vídeo e leia os pontos abaixo.\n\n## Quem procurar\n- **Supervisor do posto:** dúvidas sobre escala e rotina\n- **RH:** documentos, ponto e benefícios\n- **Central 24h:** qualquer emergência no posto\n\n## Seu primeiro dia\n1. Chegue 15 minutos antes do horário\n2. Apresente-se ao supervisor com o uniforme completo\n3. Leia o livro de ocorrências do turno anterior\n4. Confirme os contatos de emergência do posto\n\n> Guarde o número da Central 24h no seu celular.' },
    { id: 2, area: 'geral', titulo: 'Uniforme e postura no posto', resumo: 'Como se apresentar e se comportar com moradores e clientes.', video: false, min: 4,
      texto: '## Uniforme\n- Sempre limpo e completo, com crachá visível\n- Calçado fechado e engraxado\n\n## Postura\n- Cumprimente todos com educação\n- Celular pessoal só no intervalo\n- Nunca deixe o posto sem rendição\n\n> Em caso de dúvida, pergunte ao supervisor antes de agir.' },
    { id: 3, area: 'portaria', titulo: 'Controle de acesso de visitantes', resumo: 'Passo a passo para identificar, liberar e registrar visitantes.', video: true, min: 8,
      texto: '## Antes de liberar\n1. Peça documento com foto\n2. Confirme com o morador pelo interfone\n3. Registre nome, documento e horário no sistema\n\n## Nunca faça\n- Liberar sem confirmação do morador\n- Deixar o portão aberto sem acompanhar a entrada\n\n> **Dica:** visitantes frequentes podem ser pré-cadastrados pelo morador no app.' },
    { id: 4, area: 'portaria', titulo: 'Recebimento de encomendas', resumo: 'Como receber, registrar e entregar encomendas sem erro.', video: true, min: 5,
      texto: '## Recebendo\n1. Confira nome e unidade na etiqueta\n2. Registre no sistema e tire foto do pacote\n3. Avise o morador pelo app\n\n## Entregando\n- Peça confirmação no app ou assinatura no livro\n- Nunca entregue para terceiros sem autorização' },
    { id: 5, area: 'portaria', titulo: 'Interfone e abertura de portões', resumo: 'Uso correto do interfone e das eclusas de pedestres e veículos.', video: false, min: 4,
      texto: '## Eclusa\nSó abra o segundo portão depois que o primeiro estiver **totalmente fechado**.\n\n## Interfone\n- Atenda em até 3 toques\n- Identifique-se: "Portaria, boa tarde"' },
    { id: 6, area: 'vigilancia', titulo: 'Ronda noturna: checklist', resumo: 'Pontos obrigatórios, horários e o que observar em cada ronda.', video: true, min: 10,
      texto: '## Antes de sair\n- Lanterna carregada e rádio testado\n- Avise a portaria que está saindo para a ronda\n\n## Durante a ronda\n1. Siga o roteiro marcado no mapa do posto\n2. Registre cada ponto no bastão/app de ronda\n3. Observe portas, janelas, luzes e cercas\n\n## Encontrou algo errado?\nNão se exponha. Afaste-se, comunique a Central 24h e registre a ocorrência.' },
    { id: 7, area: 'vigilancia', titulo: 'Registro de ocorrências', resumo: 'Como escrever uma ocorrência clara, completa e objetiva.', video: false, min: 5,
      texto: '## O que não pode faltar\n- Data, hora e local exato\n- O que aconteceu, em ordem\n- Pessoas envolvidas e testemunhas\n- O que foi feito e quem foi avisado\n\n> Escreva só fatos. Nada de opinião.' },
    { id: 8, area: 'vigilancia', titulo: 'Abordagem segura', resumo: 'Distância, tom de voz e quando acionar apoio.', video: true, min: 7,
      texto: '## Regras básicas\n1. Mantenha distância segura\n2. Fale com calma e firmeza\n3. Nunca entre em discussão\n4. Na dúvida, acione apoio pela Central' },
    { id: 9, area: 'limpeza', titulo: 'Produtos e diluição correta', resumo: 'Quanto usar de cada produto e como evitar acidentes.', video: true, min: 6,
      texto: '## Segurança primeiro\n- Use luvas e calçado antiderrapante\n- **Nunca misture** cloro com outros produtos\n\n## Diluição\nSiga a tabela colada no DML. Produto demais não limpa mais: só estraga o piso e desperdiça.' },
    { id: 10, area: 'limpeza', titulo: 'Limpeza de áreas comuns', resumo: 'Ordem certa: de cima para baixo, do limpo para o sujo.', video: false, min: 5,
      texto: '## Ordem\n1. Recolha o lixo\n2. Tire o pó de cima para baixo\n3. Varra e depois passe pano\n4. Sinalize piso molhado com a placa' },
    { id: 11, area: 'monitoramento', titulo: 'Operação do sistema de câmeras', resumo: 'Telas, gravações e como exportar um trecho de vídeo.', video: true, min: 12,
      texto: '## Rotina do operador\n- Confira se todas as câmeras estão online no início do turno\n- Reporte câmera fora do ar na hora\n\n## Exportar vídeo\n1. Busque data e hora\n2. Marque início e fim\n3. Exporte e registre o pedido no sistema' },
    { id: 12, area: 'monitoramento', titulo: 'Disparo de alarme: o que fazer', resumo: 'Procedimento em caso de alarme disparado no cliente.', video: true, min: 6,
      texto: '## Procedimento\n1. Verifique as câmeras do local\n2. Ligue para o contato responsável\n3. Se houver suspeita, acione a viatura e a polícia\n4. Registre tudo na ocorrência' }
  ];

  /* ---------- "Sessão" de mentira (só no navegador) ---------- */
  var KEY = 'sekron_func_demo';
  function sessao() { try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; } }
  function salvar(s) { sessionStorage.setItem(KEY, JSON.stringify(s)); }
  function sair() { sessionStorage.removeItem(KEY); location.href = 'index.html'; }

  var DONE_KEY = 'sekron_func_vistos';
  function vistos() { try { return JSON.parse(localStorage.getItem(DONE_KEY)) || [3, 1]; } catch (e) { return [3, 1]; } }
  function setVisto(id, on) {
    var v = vistos().filter(function (x) { return x !== id; });
    if (on) v.push(id);
    localStorage.setItem(DONE_KEY, JSON.stringify(v));
  }

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function areaNome(id) { var a = AREAS.filter(function (x) { return x.id === id; })[0]; return a ? a.nome : ''; }
  function iniciais(nome) { return nome.split(/\s+/).slice(0, 2).map(function (p) { return p[0]; }).join('').toUpperCase(); }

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

  /* ---------- Login ---------- */
  function paginaLogin() {
    var form = $('#loginForm'), user = $('#cpf'), pass = $('#senha'), err = $('#loginErro');
    olho($('#olho'), pass);
    user.addEventListener('input', function () {
      if (/^[\d.\-\s]*$/.test(user.value)) user.value = mascaraCpf(user.value);
      user.classList.remove('is-error'); err.hidden = true;
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var u = user.value.trim(), s = pass.value;
      function erro(msg) { err.textContent = msg; err.hidden = false; user.classList.add('is-error'); }

      // Acesso de administrador (prévia): admin / admin
      if (u.toLowerCase() === 'admin') {
        if (s !== 'admin') return erro('Usuário ou senha incorretos.');
        salvar({ nome: 'Administrador', area: 'geral', admin: true });
        location.href = 'tutoriais.html';
        return;
      }
      if (!cpfValido(u)) return erro('Confira o CPF digitado.');
      if (!s) return erro('Digite a sua senha.');
      // Primeiro acesso: senha = CPF -> obriga a trocar
      if (digitos(s) === digitos(u) && s.length === digitos(s).length) {
        salvar({ nome: 'João da Silva', area: 'portaria', cpf: digitos(u), trocar: true });
        location.href = 'trocar-senha.html';
        return;
      }
      salvar({ nome: 'João da Silva', area: 'portaria', cpf: digitos(u) });
      location.href = 'tutoriais.html';
    });
  }

  /* ---------- Troca de senha ---------- */
  function paginaTrocar() {
    var s = sessao();
    if (!s) { location.href = 'index.html'; return; }
    $('#nomeTroca').textContent = s.nome.split(' ')[0];
    var nova = $('#nova'), conf = $('#confirma'), btn = $('#salvar'), bar = $('#meter');
    olho($('#olho1'), nova); olho($('#olho2'), conf);
    var cpf = s.cpf || '';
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
      bar.style.background = pts >= 3 ? 'var(--ok)' : pts === 2 ? 'var(--gold)' : 'var(--danger)';
      btn.disabled = !(r.tam && r.mix && r.cpf && r.igual);
    }
    nova.addEventListener('input', checar); conf.addEventListener('input', checar);
    $('#trocaForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (btn.disabled) return;
      delete s.trocar; salvar(s);
      location.href = 'tutoriais.html?senha=ok';
    });
    checar();
  }

  /* ---------- Topo comum ---------- */
  function exigirLogin() {
    var s = sessao();
    if (!s) { location.href = 'index.html'; return null; }
    if (s.trocar) { location.href = 'trocar-senha.html'; return null; }
    $('#userNome').textContent = s.nome;
    $('#userArea').textContent = s.admin ? 'Administrador' : areaNome(s.area);
    $('#avatar').textContent = iniciais(s.nome);
    $('#sair').addEventListener('click', sair);
    return s;
  }

  function thumb(t, big) {
    return '<div class="thumb">' +
      (vistos().indexOf(t.id) > -1 && !big ? '<span class="done-badge"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Concluído</span>' : '') +
      '<svg viewBox="0 0 24 24">' + ICONS[t.area] + '</svg>' +
      (t.video ? '<span class="play"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg>Vídeo</span>' : '') +
      '</div>';
  }
  function meta(t) {
    return '<div class="meta"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' + t.min + ' min</span>' +
      '<span><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/></svg>' + (t.video ? 'Vídeo + texto' : 'Texto') + '</span></div>';
  }

  /* ---------- Lista de tutoriais ---------- */
  function paginaLista() {
    var s = exigirLogin(); if (!s) return;
    if (/senha=ok/.test(location.search)) { $('#senhaOk').hidden = false; history.replaceState(null, '', 'tutoriais.html'); }
    $('#ola').textContent = 'Olá, ' + s.nome.split(' ')[0] + '!';

    var v = vistos(), total = TUTORIAIS.length, feitos = TUTORIAIS.filter(function (t) { return v.indexOf(t.id) > -1; }).length;
    $('#progNum').innerHTML = feitos + ' <small>de ' + total + ' concluídos</small>';
    setTimeout(function () { $('#progBar').style.width = Math.round(feitos / total * 100) + '%'; }, 80);

    // Continuar: primeiro tutorial não visto da área da pessoa (ou geral)
    var prox = TUTORIAIS.filter(function (t) { return v.indexOf(t.id) === -1 && (t.area === s.area || t.area === 'geral'); })[0]
      || TUTORIAIS.filter(function (t) { return v.indexOf(t.id) === -1; })[0];
    var cont = $('#continuar');
    if (prox) {
      cont.innerHTML = '<a class="continue" href="tutorial.html?id=' + prox.id + '">' + thumb(prox, true) +
        '<div class="continue-body"><span class="tag">' + areaNome(prox.area) + '</span><h3>' + esc(prox.titulo) + '</h3><p>' + esc(prox.resumo) + '</p>' + meta(prox) + '</div></a>';
    } else { $('#contSec').hidden = true; }

    var filtro = 'todos', busca = '';
    var chips = $('#chips');
    var lista = [{ id: 'todos', nome: 'Todos' }].concat(AREAS);
    chips.innerHTML = lista.map(function (a) {
      var n = a.id === 'todos' ? total : TUTORIAIS.filter(function (t) { return t.area === a.id; }).length;
      return '<button class="chip' + (a.id === filtro ? ' is-on' : '') + '" data-area="' + a.id + '">' + a.nome + '<span class="count">' + n + '</span></button>';
    }).join('');
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      filtro = b.dataset.area;
      chips.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('is-on', c === b); });
      render();
    });
    $('#busca').addEventListener('input', function (e) { busca = e.target.value.trim().toLowerCase(); render(); });

    function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function render() {
      var q = norm(busca);
      var itens = TUTORIAIS.filter(function (t) {
        return (filtro === 'todos' || t.area === filtro) && (!q || norm(t.titulo + ' ' + t.resumo + ' ' + t.texto).indexOf(q) > -1);
      });
      $('#listaTitulo').textContent = filtro === 'todos' ? 'Todos os tutoriais' : areaNome(filtro);
      $('#listaQtd').textContent = itens.length + (itens.length === 1 ? ' tutorial' : ' tutoriais');
      $('#grid').innerHTML = itens.length ? itens.map(function (t) {
        return '<a class="card" href="tutorial.html?id=' + t.id + '">' + thumb(t) +
          '<div class="card-body"><span class="tag">' + areaNome(t.area) + '</span><h3>' + esc(t.titulo) + '</h3><p>' + esc(t.resumo) + '</p>' + meta(t) + '</div></a>';
      }).join('') : '<div class="empty">Nenhum tutorial encontrado para "' + esc(busca) + '".</div>';
    }
    render();
  }

  /* ---------- Texto simples -> HTML ---------- */
  function renderTexto(txt) {
    var out = '', lista = null, par = [];
    function inl(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
    function fp() { if (par.length) { out += '<p>' + par.map(inl).join('<br>') + '</p>'; par = []; } }
    function fl() { if (lista) { out += '</' + lista + '>'; lista = null; } }
    txt.split('\n').forEach(function (l) {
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

  /* ---------- Página do tutorial ---------- */
  function paginaTutorial() {
    var s = exigirLogin(); if (!s) return;
    var id = +(new URLSearchParams(location.search).get('id')) || 1;
    var t = TUTORIAIS.filter(function (x) { return x.id === id; })[0] || TUTORIAIS[0];
    document.title = t.titulo + ' | Área do funcionário';
    $('#crumbArea').textContent = areaNome(t.area);
    $('#crumbArea').href = 'tutoriais.html';
    $('#crumbTitulo').textContent = t.titulo;
    $('#tag').textContent = areaNome(t.area);
    $('#titulo').textContent = t.titulo;
    $('#lead').textContent = t.resumo;
    $('#meta').innerHTML = meta(t);
    $('#conteudo').innerHTML = renderTexto(t.texto);
    if (!t.video) $('#video').hidden = true;

    var btn = $('#concluir');
    function pintar() {
      var on = vistos().indexOf(t.id) > -1;
      btn.classList.toggle('is-done', on);
      btn.innerHTML = on ? '✓ Concluído' : 'Marcar como concluído';
    }
    btn.addEventListener('click', function () { setVisto(t.id, vistos().indexOf(t.id) === -1); pintar(); trilha(); });
    pintar();

    var mesma = TUTORIAIS.filter(function (x) { return x.area === t.area; });
    var i = mesma.indexOf(t);
    var prox = mesma[i + 1];
    $('#prox').innerHTML = prox ? '<a class="btn btn--dark" href="tutorial.html?id=' + prox.id + '">Próximo: ' + esc(prox.titulo) + ' →</a>' : '<a class="btn btn--dark" href="tutoriais.html">Voltar aos tutoriais</a>';

    $('#trilhaTitulo').textContent = 'Trilha: ' + areaNome(t.area);
    function trilha() {
      var v = vistos();
      $('#trilha').innerHTML = mesma.map(function (x, n) {
        var cls = (x.id === t.id ? ' is-current' : '') + (v.indexOf(x.id) > -1 ? ' is-done' : '');
        return '<a class="' + cls + '" href="tutorial.html?id=' + x.id + '"><span class="n">' + (v.indexOf(x.id) > -1 ? '✓' : n + 1) + '</span><span>' + esc(x.titulo) + '</span></a>';
      }).join('');
    }
    trilha();
  }

  var p = document.body.dataset.page;
  if (p === 'login') paginaLogin();
  else if (p === 'trocar') paginaTrocar();
  else if (p === 'lista') paginaLista();
  else if (p === 'tutorial') paginaTutorial();
})();
