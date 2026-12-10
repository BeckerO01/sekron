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
  var css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = base + 'css/cookies.css?v=20261210b';
  document.head.appendChild(css);

  var box = document.createElement('div');
  box.className = 'sk-cookies';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-live', 'polite');
  box.setAttribute('aria-labelledby', 'skCookiesTit');
  box.innerHTML =
    '<div class="sk-cookies__foto"><img src="' + base + 'assets/img/cookie-vigilante.webp" alt="Vigilante da Sekron oferecendo um cookie" width="340" height="420" decoding="async"></div>' +
    '<div class="sk-cookies__corpo">' +
      '<p class="sk-cookies__eyebrow">Segurança até nos cookies</p>' +
      '<h2 class="sk-cookies__tit" id="skCookiesTit">Aceita um cookie?</h2>' +
      '<p class="sk-cookies__txt">Aqui a gente só usa os essenciais: para o site funcionar e para o login da área do funcionário. ' +
      'Nada de propaganda nem rastreamento.</p>' +
      '<div class="sk-cookies__btns">' +
        '<button type="button" class="sk-cookies__btn sk-cookies__btn--ok" data-v="todos">Aceitar o cookie <span aria-hidden="true">🍪</span></button>' +
        '<button type="button" class="sk-cookies__btn" data-v="essenciais">Só os essenciais</button>' +
      '</div>' +
    '</div>';
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-v]'); if (!b) return;
    set(b.getAttribute('data-v'));
    if (b.getAttribute('data-v') === 'essenciais') { limparExtras(); window.addEventListener('pagehide', limparExtras); }
    box.classList.add('is-out');
    setTimeout(function () { box.remove(); }, 400);
  });
  function mostrar() { document.body.appendChild(box); requestAnimationFrame(function () { box.classList.add('is-in'); }); }
  if (document.body) setTimeout(mostrar, 600); else document.addEventListener('DOMContentLoaded', function () { setTimeout(mostrar, 600); });
})();
