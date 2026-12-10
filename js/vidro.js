/* Vidro líquido (liquid-glass, MIT, Asimov Academy) nos botões transparentes do site
   e barra de rolagem própria: trilho transparente com o "polegar" de vidro, sem ocupar espaço na página. */
(function () {
  'use strict';
  var base = (document.currentScript && document.currentScript.src.replace(/js\/vidro\.js.*$/, '')) || '/';

  // Carrega a biblioteca uma vez só (o aviso de cookies usa a mesma)
  if (!document.querySelector('link[href*="liquid-glass.min.css"]')) {
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = base + 'assets/vendor/liquid-glass/liquid-glass.min.css?v=1'; document.head.appendChild(l);
  }
  var v = document.createElement('link'); v.rel = 'stylesheet'; v.href = base + 'css/vidro.css?v=2'; document.head.appendChild(v);
  if (!document.querySelector('script[src*="liquid-glass.min.js"]')) {
    var s = document.createElement('script'); s.src = base + 'assets/vendor/liquid-glass/liquid-glass.min.js?v=1'; s.defer = true; document.head.appendChild(s);
  }

  var ALVOS = '.btn--ghost, .staff-btn, .socials a, .f-top'; // menu-toggle fora: o vidro criava um tracinho solto embaixo dele no celular
  function vidro(el, extra) {
    if (el.classList.contains('glass')) return;
    el.classList.add('glass', 'sk-vidro');
    el.setAttribute('data-glass-appearance', 'dark');
    el.setAttribute('data-glass', 'clear');
    el.setAttribute('data-glass-refraction', '50');
    el.setAttribute('data-glass-bezel', extra && extra.bezel || '16');
    el.setAttribute('data-glass-dispersion', '0.08');
  }
  function iniciar() {
    Array.prototype.forEach.call(document.querySelectorAll(ALVOS), function (el) { vidro(el); });
    barra();
  }

  /* ---------- Barra de rolagem ---------- */
  function barra() {
    if (!window.matchMedia || !matchMedia('(pointer: fine)').matches) return; // celular já tem a dele, por cima do site
    var root = document.documentElement;
    root.classList.add('sk-barra');
    var trilho = document.createElement('div'); trilho.className = 'sk-rolagem'; trilho.setAttribute('aria-hidden', 'true');
    var polegar = document.createElement('div'); polegar.className = 'sk-rolagem__polegar';
    vidro(polegar, { bezel: '6' });
    trilho.appendChild(polegar); document.body.appendChild(trilho);

    var arrastando = false, y0 = 0, s0 = 0, parado;
    function medidas() {
      var vh = window.innerHeight, total = root.scrollHeight, h = trilho.clientHeight;
      var ph = Math.max(48, Math.round(h * vh / total));
      return { vh: vh, max: Math.max(1, total - vh), h: h, ph: ph };
    }
    function atualizar() {
      var m = medidas();
      trilho.classList.toggle('is-sem', m.max <= 2);
      polegar.style.height = m.ph + 'px';
      polegar.style.transform = 'translateY(' + Math.round((m.h - m.ph) * (window.scrollY / m.max)) + 'px)';
      trilho.classList.add('is-ativo'); clearTimeout(parado);
      parado = setTimeout(function () { if (!arrastando) trilho.classList.remove('is-ativo'); }, 1200);
    }
    function rolarPara(y) { window.scrollTo({ top: y, behavior: 'instant' }); }
    polegar.addEventListener('pointerdown', function (e) {
      arrastando = true; y0 = e.clientY; s0 = window.scrollY; polegar.setPointerCapture(e.pointerId);
      trilho.classList.add('is-arrastando'); e.preventDefault();
    });
    polegar.addEventListener('pointermove', function (e) {
      if (!arrastando) return; var m = medidas();
      rolarPara(s0 + (e.clientY - y0) * m.max / Math.max(1, m.h - m.ph));
    });
    function soltar() { arrastando = false; trilho.classList.remove('is-arrastando'); atualizar(); }
    polegar.addEventListener('pointerup', soltar); polegar.addEventListener('pointercancel', soltar);
    trilho.addEventListener('pointerdown', function (e) {
      if (e.target !== trilho) return; var m = medidas(), r = trilho.getBoundingClientRect();
      window.scrollTo({ top: ((e.clientY - r.top - m.ph / 2) / Math.max(1, m.h - m.ph)) * m.max, behavior: 'smooth' });
    });
    window.addEventListener('scroll', atualizar, { passive: true });
    window.addEventListener('resize', atualizar);
    if (window.ResizeObserver) new ResizeObserver(atualizar).observe(document.body);
    atualizar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
