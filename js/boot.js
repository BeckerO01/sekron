/* Roda antes da página aparecer (preloader e rolagem). Fica em arquivo para a política de segurança (CSP) não precisar liberar script embutido. */
(function () {
  var root = document.documentElement;
  // Marca que o JS está ativo (esconde elementos até a animação).
  root.classList.add('js', 'is-loading');

  // Preloader só na 1ª visita. Quem já visitou começa com ele invisível;
  // o main.js só o mostra se o site ainda estiver carregando.
  try { if (localStorage.getItem('sekron_visitou')) root.classList.add('returning'); } catch (e) {}

  // ?loader na URL força o preloader aparecer (para revisar), mesmo para quem já visitou
  if (/[?&]loader=/.test(location.search)) root.setAttribute('data-loader-forced', '');

  // Ao atualizar a página, sempre começa no topo (hero), sem restaurar rolagem nem âncora (#servicos etc.).
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.__sekronHash = location.hash; // guardado antes de limpar (a página Contato usa para abrir a aba certa)
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo(0, 0);
  window.addEventListener('beforeunload', function () { window.scrollTo(0, 0); });

  // Enquanto o loader aparece, bloqueia roda do mouse, toque e teclas de rolagem.
  var keys = { ' ': 1, PageUp: 1, PageDown: 1, End: 1, Home: 1, ArrowUp: 1, ArrowDown: 1, ArrowLeft: 1, ArrowRight: 1 };
  function block(e) {
    if (!root.classList.contains('is-loading')) return;
    if (e.type === 'keydown' && !keys[e.key]) return;
    e.preventDefault();
  }
  window.addEventListener('wheel', block, { passive: false });
  window.addEventListener('touchmove', block, { passive: false });
  window.addEventListener('keydown', block);

  // Libera a rolagem (chamado pelo main.js quando o loader termina).
  window.__sekronUnlock = function () {
    window.scrollTo(0, 0);
    root.classList.remove('is-loading');
    if (document.body) document.body.classList.remove('is-loading');
  };

  // Garante saída do preloader se algo falhar.
  window.__sekronFailsafe = setTimeout(function () {
    root.classList.remove('js');
    window.__sekronUnlock();
    var p = document.getElementById('preloader'); if (p) p.remove();
  }, 9000);
})();
