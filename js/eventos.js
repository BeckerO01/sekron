/* Página Eventos: pisca-pisca, neve e contagem para o Natal */
(function () {
  var section = document.getElementById('natal');
  if (!section) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Pisca-pisca: lâmpadas espalhadas pela largura, seguindo a curva do fio
  var lights = section.querySelector('.xm-lights');
  var colors = ['#ff4d4d', '#ffd36b', '#4ade80', '#60a5fa', '#f472b6'];
  function buildLights() {
    if (!lights) return;
    lights.innerHTML = '';
    var n = Math.max(9, Math.round(window.innerWidth / 70));
    for (var i = 0; i < n; i++) {
      var t = i / (n - 1), y = 8 + Math.sin(t * Math.PI) * 24;
      var b = document.createElement('i');
      b.className = 'xm-bulb';
      b.style.setProperty('--b', colors[i % colors.length]);
      b.style.setProperty('--y', y.toFixed(1));
      b.style.setProperty('--d', ((i % 3) * 0.5) + 's');
      lights.appendChild(b);
    }
  }
  buildLights();
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildLights, 200); });

  // Contagem regressiva até 25/12 (no dia 25 e até o fim do ano, mostra boas festas)
  var box = document.getElementById('xmCount');
  if (box) {
    var label = box.querySelector('.xm-count-label');
    var f = {}; ['d', 'h', 'm', 's'].forEach(function (k) { f[k] = box.querySelector('[data-xm="' + k + '"]'); });
    var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
    var tick = function () {
      var now = new Date(), y = now.getFullYear();
      if (now.getMonth() === 11 && now.getDate() >= 25) {
        box.classList.add('is-day');
        label.textContent = now.getDate() === 25 ? 'Feliz Natal! 🎄' : 'Boas festas e feliz ' + (y + 1) + '!';
        return;
      }
      var diff = Math.max(0, new Date(y, 11, 25) - now) / 1000;
      f.d.textContent = Math.floor(diff / 86400);
      f.h.textContent = pad(Math.floor(diff % 86400 / 3600));
      f.m.textContent = pad(Math.floor(diff % 3600 / 60));
      f.s.textContent = pad(Math.floor(diff % 60));
    };
    tick(); setInterval(tick, 1000);
  }

  // Neve: só anima com a seção visível
  var cv = section.querySelector('.xm-snow');
  if (!cv || reduce || !cv.getContext) return;
  var ctx = cv.getContext('2d'), flakes = [], w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), raf = 0, on = false;
  function size() {
    w = section.offsetWidth; h = section.offsetHeight;
    cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.round(w * h / 9000); n = Math.min(n, 260);
    flakes = [];
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + .6, v: Math.random() * .6 + .3, o: Math.random() * Math.PI * 2, a: Math.random() * .5 + .35 });
  }
  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (var i = 0; i < flakes.length; i++) {
      var p = flakes[i];
      p.y += p.v; p.o += .01; p.x += Math.sin(p.o) * .35;
      if (p.y > h + 4) { p.y = -4; p.x = Math.random() * w; }
      ctx.globalAlpha = p.a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = '#fff'; ctx.fill();
    }
    raf = on ? requestAnimationFrame(frame) : 0;
  }
  size();
  // refaz o tamanho quando a seção muda de altura (fotos carregando, giro da tela)
  var rs, lastW = w, lastH = h;
  new ResizeObserver(function () {
    if (section.offsetWidth === lastW && section.offsetHeight === lastH) return;
    lastW = section.offsetWidth; lastH = section.offsetHeight;
    clearTimeout(rs); rs = setTimeout(size, 150);
  }).observe(section);
  new IntersectionObserver(function (es) {
    on = es[0].isIntersecting;
    if (on && !raf) raf = requestAnimationFrame(frame);
  }).observe(section);
})();
