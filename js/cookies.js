/* Aviso de cookies ao entrar no site (Grupo Sekron).
   O site só usa o essencial: cookie de login da área do funcionário (protegido: HttpOnly, Secure, SameSite)
   e o armazenamento do navegador para lembrar a visita e esta escolha. Nada de propaganda ou rastreamento. */
(function () {
  'use strict';
  var KEY = 'sekron_cookies';
  var EXTRAS = ['sekron_visitou'];
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return 'erro'; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function limparExtras() { try { EXTRAS.forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {} }

  var escolha = get();
  if (escolha === 'essenciais') { limparExtras(); window.addEventListener('pagehide', limparExtras); }
  if (escolha) return;

  var base = (document.currentScript && document.currentScript.src.replace(/js\/cookies\.js.*$/, '')) || '/';
  function addCss(href) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.appendChild(l); }
  // Vidro líquido estilo Apple: biblioteca liquid-glass (MIT, Asimov Academy), servida pelo próprio site
  if (!document.querySelector('link[href*="liquid-glass.min.css"]')) addCss(base + 'assets/vendor/liquid-glass/liquid-glass.min.css?v=1');
  addCss(base + 'css/cookies.css?v=20261210i');
  var lg = document.createElement('script');
  lg.src = base + 'assets/vendor/liquid-glass/liquid-glass.min.js?v=1';
  lg.defer = true;

  var box = document.createElement('div');
  box.className = 'sk-cookies glass';
  box.setAttribute('data-glass-appearance', 'dark');
  // lente de verdade: a borda curva puxa e distorce o que está em volta
  box.setAttribute('data-glass', 'clear');
  box.setAttribute('data-glass-dim', '');
  box.setAttribute('data-glass-refraction', '60');
  box.setAttribute('data-glass-bezel', '32');
  box.setAttribute('data-glass-dispersion', '0.12');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-live', 'polite');
  box.setAttribute('aria-labelledby', 'skCookiesTit');
  box.innerHTML =
    '<div class="sk-cookies__foto"><img src="' + base + 'assets/img/cookie-vigilante.webp?v=2" alt="Vigilante da Sekron oferecendo um cookie" width="340" height="420" decoding="async"></div>' +
    '<div class="sk-cookies__corpo">' +
      '<h2 class="sk-cookies__tit" id="skCookiesTit">Aceita um cookie?</h2>' +
      '<p class="sk-cookies__txt">Os cookies são usados somente para melhorar o site.</p>' +
      '<div class="sk-cookies__btns">' +
        '<button type="button" class="sk-cookies__btn sk-cookies__btn--ok" data-v="todos">Aceitar <span aria-hidden="true">🍪</span></button>' +
        '<button type="button" class="sk-cookies__btn" data-v="essenciais">Só os essenciais</button>' +
      '</div>' +
    '</div>';
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b) return;
    set(b.getAttribute('data-v'));
    try { window.dispatchEvent(new CustomEvent('sekron:cookies', { detail: b.getAttribute('data-v') })); } catch (err) {}
    if (b.getAttribute('data-v') === 'essenciais') { limparExtras(); window.addEventListener('pagehide', limparExtras); }
    box.classList.add('is-out');
    setTimeout(function () { box.remove(); }, 400);
  });
  function mostrar() {
    document.body.appendChild(box);
    if (!document.querySelector('script[src*="liquid-glass.min.js"]')) document.head.appendChild(lg);
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add('is-in'); }); });
  }
  if (document.body) setTimeout(mostrar, 600); else document.addEventListener('DOMContentLoaded', function () { setTimeout(mostrar, 600); });
})();
