/* =========================================================
   Grupo Sekron — Home
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = !!window.gsap;
  if (hasGsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  // animações com lista vazia (páginas sem foto no topo, por exemplo) são normais aqui: sem aviso no console
  if (hasGsap) gsap.config({ nullTargetWarn: false });

  /* ---------- Rolagem suave (Lenis), como no site de referência ---------- */
  let lenis = null;
  if (hasGsap && window.ScrollTrigger && window.Lenis && !reduceMotion) {
    lenis = new Lenis({ lerp: 0.1, anchors: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    if (document.documentElement.classList.contains("is-loading")) lenis.stop();
  }

  const fmt = (n) => Math.round(n).toLocaleString("pt-BR");

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Depoimentos: parede 3D com 4 colunas ----------
     Cada coluna mostra todos os depoimentos, começando num ponto diferente da lista, repetidos 3 vezes para a volta
     não ter emenda. O leitor de tela lê só a primeira volta da primeira coluna. */
  const t3d = $("#t3d");
  if (t3d) {
    const list = $(".t3d-list", t3d), plane = $(".t3d-plane", t3d);
    const cards = Array.from(list.children);
    const COLS = innerWidth > 860 ? 7 : 4, REPEAT = 3, n = cards.length;
    for (let c = 0; c < COLS; c++) {
      const start = Math.floor((c * n) / COLS);
      const order = [...cards.slice(start), ...cards.slice(0, start)];
      const col = document.createElement("div");
      col.className = "t3d-col";
      if (c % 2) col.dataset.reverse = "";
      if (c > 0) col.setAttribute("aria-hidden", "true");
      for (let r = 0; r < REPEAT; r++) {
        const g = document.createElement("div");
        g.className = "t3d-group";
        if (r > 0) g.setAttribute("aria-hidden", "true");
        order.forEach((card) => g.appendChild(card.cloneNode(true)));
        col.appendChild(g);
      }
      plane.appendChild(col);
    }
    list.remove();
    // foto que não carrega vira a inicial do nome
    $$("figcaption img", t3d).forEach((img) => img.addEventListener("error", () => {
      const s = document.createElement("span");
      s.className = "t3d-initial";
      s.textContent = (img.parentElement.textContent.trim()[0] || "").toUpperCase();
      img.replaceWith(s);
    }, { once: true }));
    t3d.classList.add("is-ready");
  }

  /* ---------- Rodapé: voltar ao topo ---------- */
  const toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", () => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })));

  /* ---------- Rodapé: brilho dourado que sobe no fim da página ----------
     Adaptado do "Ruixen Gradient Footer" (React) para JS puro, com as cores da marca. */
  (() => {
    const band = $("#fGlow");
    if (!band) return;
    // Faixas nítidas (sem desfoque): um respiro entre as colunas e tons alternados
    const VBW = 1271, VBH = 599, BARS = 11, GAP = 7, PEAK = 0.98, VALLEY = 0.55;
    // chão (0) → topo (1): âmbar escuro → dourado → dourado claro → transparente
    const STOPS = [
      [0, "#1a0f00"], [0.16, "#6b4300"], [0.3, "#b07c00"], [0.44, "#fabe21"],
      [0.58, "#ffd35c"], [0.72, "#fff0c2"], [0.86, "#fabe2155"], [1, "#fabe2100"],
    ];
    // versão um tom abaixo, usada em colunas alternadas para as faixas se destacarem
    const STOPS_B = [
      [0, "#120a00"], [0.16, "#4a2e00"], [0.3, "#8f6400"], [0.44, "#d9a419"],
      [0.58, "#f2c240"], [0.72, "#ffe39a"], [0.86, "#fabe2140"], [1, "#fabe2100"],
    ];
    const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
    const mid = (BARS - 1) / 2, colW = VBW / BARS;
    const bars = Array.from({ length: BARS }, (_, i) => {
      const t = mid === 0 ? 0 : Math.abs(i - mid) / mid;          // 0 no centro → 1 na borda
      const h = PEAK * VBH * (VALLEY + (1 - VALLEY) * (1 - Math.pow(t, 1.24)));
      return `<rect x="${i * colW + GAP / 2}" y="${VBH - h}" width="${colW - GAP}" height="${h}" fill="url(#${i % 2 ? "fGlowGradB" : "fGlowGrad"})"/>`;
    }).join("");
    band.innerHTML = `<svg viewBox="0 0 ${VBW} ${VBH}" preserveAspectRatio="none" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        ${grad("fGlowGrad", STOPS)}${grad("fGlowGradB", STOPS_B)}
      </defs>${bars}</svg>`;

    // Começa a subir quando falta menos que a altura do brilho para o fim da página; cheio no final.
    let ticking = false;
    const measure = () => {
      ticking = false;
      const h = band.offsetHeight || 1;
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      const p = Math.max(0, Math.min(1, (h - left) / h));
      band.style.transform = `scaleY(${p})`;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(measure); } };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    measure();
  })();

  /* ---------- Header ---------- */
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 30);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  const toggle = $("#menuToggle");
  toggle.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* ---------- Service cards: luz seguindo o mouse ---------- */
  $$(".service-card").forEach((c) => {
    c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", `${e.clientX - r.left}px`);
      c.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Serviços: no computador, rolagem lateral presa à rolagem da página;
     no celular (ou sem GSAP, ou com "reduzir movimento"), carrossel automático em loop, com seta ---------- */
  const HS_SCROLL = hasGsap && !!window.ScrollTrigger && !reduceMotion && matchMedia("(min-width: 861px)").matches;
  (() => {
    const viewport = $("#hsViewport"), track = $("#hsTrack"), bar = $("#hsBar");
    if (!viewport || !track) return;
    // No computador a rolagem é que leva os painéis para o lado (montado mais abaixo, junto do GSAP)
    if (HS_SCROLL) return;
    // No celular: deslizar nativo do próprio aparelho (o cartão acompanha o dedo e encaixa), sem troca automática,
    // para não brigar com a rolagem da página. A barrinha mostra quanto já foi visto.
    if (matchMedia("(max-width: 860px)").matches) {
      viewport.classList.add("hs-native");
      const upd = () => {
        const max = track.scrollWidth - track.clientWidth;
        if (bar) bar.style.transform = `scaleX(${max > 0 ? Math.min(1, track.scrollLeft / max) : 0})`;
      };
      track.addEventListener("scroll", upd, { passive: true });
      upd();
      $$("[data-hs-next]").forEach((b) => b.addEventListener("click", () => {
        const w = track.firstElementChild.getBoundingClientRect().width;
        const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 4;
        track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + w, behavior: reduceMotion ? "auto" : "smooth" });
      }));
      return;
    }
    const DELAY = 4500;
    let busy = false, timer = null, paused = false, visible = false;

    const slideW = () => track.firstElementChild.getBoundingClientRect().width;

    function restartTimer() {
      clearTimeout(timer);
      if (bar) { bar.style.animation = "none"; void bar.offsetWidth; }
      if (reduceMotion || paused || !visible || document.hidden) return;
      if (bar) bar.style.animation = `hsTimer ${DELAY}ms linear forwards`;
      timer = setTimeout(next, DELAY);
    }

    function next() {
      if (busy) return;
      busy = true;
      track.style.transition = reduceMotion ? "none" : "";
      track.style.transform = `translateX(${-slideW()}px)`;
      const done = () => {
        track.style.transition = "none";
        track.appendChild(track.firstElementChild);   // o primeiro vai para o fim: loop infinito
        track.style.transform = "translateX(0)";
        void track.offsetWidth;
        track.style.transition = "";
        busy = false;
        restartTimer();
      };
      reduceMotion ? done() : track.addEventListener("transitionend", done, { once: true });
    }

    function prev() {
      if (busy) return;
      busy = true;
      track.style.transition = "none";
      track.prepend(track.lastElementChild);
      track.style.transform = `translateX(${-slideW()}px)`;
      void track.offsetWidth;
      track.style.transition = reduceMotion ? "none" : "";
      track.style.transform = "translateX(0)";
      const done = () => { busy = false; restartTimer(); };
      reduceMotion ? done() : track.addEventListener("transitionend", done, { once: true });
    }

    $("#hsNext")?.addEventListener("click", next);
    $$("[data-hs-next]").forEach((b) => b.addEventListener("click", next));

    // Pausa com o mouse em cima, fora da tela ou com a aba escondida
    viewport.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { paused = true; restartTimer(); } });
    viewport.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { paused = false; restartTimer(); } });
    document.addEventListener("visibilitychange", restartTimer);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; restartTimer(); }, { threshold: 0.3 }).observe(viewport);

    // Quando a seção se aproxima, carrega todas as fotos (as de "fora da tela" no lado não piscam ao entrar)
    const preload = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      $$("img", track).forEach((img) => (img.loading = "eager"));
      preload.disconnect();
    }, { rootMargin: "800px 0px" });
    preload.observe(viewport);

    // Arrastar no celular
    let startX = null;
    viewport.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) (dx < 0 ? next : prev)();
    });
  })();

  /* ---------- Contato: formulário com abas; envia a mensagem pronta pelo WhatsApp ---------- */
  const ctForm = $("#ctForm");
  if (ctForm) {
    const WA = "5541998750995";
    const SUBJECTS = {
      orcamento: { label: "Pedido de orçamento", intro: "Conte o que você precisa e um especialista Sekron monta a proposta para você." },
      vagas: { label: "Trabalhe conosco", intro: "Conte um pouco sobre você e a vaga que procura. Depois de enviar, anexe o seu currículo na conversa do WhatsApp." },
      outros: { label: "Outros assuntos", intro: "Administrativo, imprensa ou ouvidoria: deixe a sua mensagem que a gente responde." },
    };
    let subject = "orcamento";
    const tabs = $$(".ct-tab", ctForm);
    const setSubject = (s) => {
      subject = SUBJECTS[s] ? s : "orcamento";
      tabs.forEach((t) => { const on = t.dataset.subject === subject; t.classList.toggle("is-active", on); t.setAttribute("aria-selected", on); });
      $$("[data-only]", ctForm).forEach((f) => { f.hidden = f.dataset.only !== subject; });
      $("#ctIntro").textContent = SUBJECTS[subject].intro;
    };
    tabs.forEach((t) => t.addEventListener("click", () => setSubject(t.dataset.subject)));
    // links do site: contato.html#vagas e contato.html#outros abrem a aba certa
    const hash = (window.__sekronHash || "").replace("#", "");
    if (SUBJECTS[hash]) setSubject(hash);

    // máscara simples de celular: (41) 99999-9999
    const cel = ctForm.elements.celular;
    cel.addEventListener("input", () => {
      const d = cel.value.replace(/\D/g, "").slice(0, 11);
      cel.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
    });

    ctForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = ctForm.elements;
      const required = [f.nome, f.celular, f.mensagem];
      let ok = true;
      required.forEach((el) => {
        const bad = !el.value.trim() || (el === f.celular && el.value.replace(/\D/g, "").length < 10);
        el.closest(".ct-field").classList.toggle("is-invalid", bad);
        if (bad) ok = false;
      });
      $("#ctError").hidden = ok;
      if (!ok) { required.find((el) => el.closest(".ct-field").classList.contains("is-invalid")).focus(); return; }

      const lines = [`Olá! Vim pelo site da Sekron.`, `*Assunto:* ${SUBJECTS[subject].label}`, `*Nome:* ${f.nome.value.trim()}`, `*Celular:* ${f.celular.value.trim()}`];
      if (f.email.value.trim()) lines.push(`*E-mail:* ${f.email.value.trim()}`);
      if (subject === "orcamento" && f.empresa.value.trim()) lines.push(`*Empresa/condomínio:* ${f.empresa.value.trim()}`);
      if (subject === "orcamento" && f.cnpj.value.trim()) lines.push(`*CNPJ:* ${f.cnpj.value.trim()}`);
      if (subject === "vagas" && f.vaga.value.trim()) lines.push(`*Vaga de interesse:* ${f.vaga.value.trim()}`);
      lines.push("", f.mensagem.value.trim());
      window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
      if (window.sekronLead) window.sekronLead("formulario");
      $("#ctNote").hidden = true;
      $("#ctDone").hidden = false;
    });
    ctForm.addEventListener("input", (e) => { const fld = e.target.closest(".ct-field"); if (fld) fld.classList.remove("is-invalid"); });
  }

  /* ---------- Botão Anti-Metal: chevrons de pontinhos animados (adaptado do componente React) ---------- */
  const CHEV_DOTS = [[2, 2, 0], [5, 5, .05], [8, 8, .1], [5, 11, .15], [2, 14, .2], [6, 2, .05], [9, 5, .1], [12, 8, .15], [9, 11, .2], [6, 14, .25]];
  const chevron = (index) => `<svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true" focusable="false"><g fill="#0f0f0f">${
    CHEV_DOTS.map(([x, y, d]) => `<circle class="am-dot" cx="${x}" cy="${y}" r="1" style="animation-delay:${(index * 0.12 + d).toFixed(2)}s"/>`).join("")}</g></svg>`;
  $$("[data-chevrons]").forEach((el) => { el.innerHTML = [0, 1, 2, 3, 4].map(chevron).join(""); });

  /* ---------- Home: cartões que inclinam em 3D seguindo o mouse (como no inkgames) ---------- */
  if (matchMedia("(hover: hover)").matches && !reduceMotion) {
    $$(".tcard").forEach((card) => {
      const inner = $(".tcard-inner", card);
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        inner.style.transition = "transform .15s ease-out";
        inner.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 14}deg) translateZ(10px)`;
        inner.style.setProperty("--gx", `${x * 100}%`);
        inner.style.setProperty("--gy", `${y * 100}%`);
      });
      card.addEventListener("pointerleave", () => { inner.style.transition = ""; inner.style.transform = ""; });
    });
  }

  /* ---------- Counters ---------- */
  function runCounter(el, delay = 0) {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const end = +el.dataset.count;
    if (!hasGsap || reduceMotion) { el.textContent = fmt(end); return; }
    const o = { v: 0 };
    el.textContent = "0";
    gsap.to(o, { v: end, duration: 2, delay, ease: "expo.out", onUpdate: () => (el.textContent = fmt(o.v)) });
  }

  /* ---------- Sem GSAP ou movimento reduzido: mostra tudo direto ---------- */
  const preloader = $("#preloader");
  function revealAllStatic() {
    clearTimeout(window.__sekronFailsafe);
    document.documentElement.classList.remove("js");
    window.__sekronUnlock();
    if (preloader) preloader.remove();
    $$("[data-count]").forEach((el) => (el.textContent = fmt(+el.dataset.count)));
    $$(".steps li").forEach((li) => li.classList.add("is-in"));
  }
  if (!hasGsap || reduceMotion) {
    if (document.readyState === "complete") revealAllStatic();
    else addEventListener("load", revealAllStatic);
    return;
  }

  /* =========================================================
     PRELOADER — uma animação de carregamento + uma transição
     ========================================================= */
  clearTimeout(window.__sekronFailsafe);
  window.__sekronFailsafe = setTimeout(revealAllStatic, 10000);

  const loaded = new Promise((res) => {
    if (document.readyState === "complete") res();
    else addEventListener("load", res, { once: true });
    setTimeout(res, 4000); // nunca segura o visitante mais que isso
  });

  const finishPreloader = () => {
    clearTimeout(window.__sekronFailsafe);
    window.__sekronUnlock();
    if (preloader) preloader.remove();
    if (lenis) { lenis.start(); lenis.scrollTo(0, { immediate: true }); }
    ScrollTrigger.refresh();
  };

  const runPreloader = () => defaultPreloader();

  // Sem preloader: o site já está pronto, entra direto com a abertura do hero
  const skipPreloader = () => {
    finishPreloader();
    heroIntro();
  };

  const returning = document.documentElement.classList.contains("returning");
  try { localStorage.setItem("sekron_visitou", "1"); } catch (e) {}

  if (!preloader) {
    skipPreloader();                                 // páginas internas (Quem Somos etc.): sem preloader
  } else if (!returning || document.documentElement.hasAttribute("data-loader-forced")) {
    preloader.style.opacity = "1";                   // ?loader= força o preloader visível mesmo para quem já visitou
    runPreloader();                                  // 1ª visita (ou teste com ?loader=): preloader completo
  } else if (document.readyState === "complete") {
    skipPreloader();                                 // já visitou e o site já carregou
  } else {
    // Já visitou: espera um instante. Se carregar rápido, pula; se demorar, mostra o preloader.
    let shown = false;
    const slow = setTimeout(() => {
      shown = true;
      gsap.to(preloader, { opacity: 1, duration: 0.3 });
      runPreloader();
    }, 500);
    addEventListener("load", () => { if (!shown) { clearTimeout(slow); skipPreloader(); } }, { once: true });
  }

  /* ---------- Preloader: logo + barra, cortina preta e dourada ---------- */
  function defaultPreloader() {
    // 1) Carregamento: logo aparece e a barra enche
    const load = gsap.timeline();
    load
      .to("#plLogo", { opacity: 1, scale: 1, duration: 0.8, ease: "power3.out" }, 0)
      .to(".pl-bar", { opacity: 1, duration: 0.4 }, 0.2)
      .to("#plBar", { scaleX: 0.85, duration: 1.3, ease: "power2.inOut" }, 0.3);

    Promise.all([loaded, new Promise((r) => load.eventCallback("onComplete", r))]).then(() => {
      // 2) Transição: barra completa, conteúdo sai e a cortina sobe (preta, depois dourada)
      gsap.timeline({ onComplete: finishPreloader })
        .to("#plBar", { scaleX: 1, duration: 0.35, ease: "power2.out" })
        .to("#plInner", { opacity: 0, y: -24, duration: 0.5, ease: "power2.in" }, "+=0.1")
        .to(".pl-layer--dark", { yPercent: -100, duration: 1, ease: "expo.inOut" }, "-=0.1")
        .to(".pl-layer--gold", { yPercent: -100, duration: 1, ease: "expo.inOut" }, "<0.12")
        .add(heroIntro, "-=0.55");
    });
  }


  /* =========================================================
     HERO INTRO
     ========================================================= */
  function heroIntro() {
    const words = $$(".hero-title .w");
    const items = $$("[data-hero]");
    // listas (e não seletores): páginas sem foto no topo, como Contato, não geram avisos
    const media = $$("#heroMedia"), mediaImg = $$("#heroMedia > img"), card = $$("#heroCard");
    gsap.set(header, { visibility: "visible" });
    gsap.set(words, { visibility: "visible", yPercent: 110 });
    gsap.set(items, { visibility: "visible", y: 24, opacity: 0 });
    gsap.set(media, { visibility: "visible", clipPath: "inset(0 0 0 100%)" });
    gsap.set(mediaImg, { scale: 1.15 });
    gsap.set(card, { opacity: 0, y: 20 });

    // Home: a luz das bordas acende e a frase sobe palavra por palavra, saindo de um leve desfoque
    $(".hero--glow")?.classList.add("is-lit");
    const stage = $(".hero--stage");
    if (stage) {
      stage.classList.add("is-lit");
      gsap.set(words, { filter: "blur(10px)" });
      gsap.fromTo($$(".eyebrow-line", stage), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "expo.out", delay: 0.5 });
    }

    gsap.timeline({ defaults: { ease: "expo.out" } })
      .from(header, { y: -20, opacity: 0, duration: 1 }, 0)
      .to(media, { clipPath: "inset(0 0 0 0%)", duration: 1.4, ease: "expo.inOut" }, 0)
      .to(mediaImg, { scale: 1, duration: 2 }, 0.2)
      .to(words, { yPercent: 0, filter: "blur(0px)", duration: 1.3, stagger: 0.12, clearProps: "filter" }, 0.25)
      .to(items, { y: 0, opacity: 1, duration: 1, stagger: 0.1 }, 0.5)
      .to(card, { opacity: 1, y: 0, duration: 1 }, 1.1)
      .add(() => $$(".hero [data-count]").forEach((el) => runCounter(el)), 1.1)
      .add(() => gsap.set(media, { clearProps: "clipPath" }));
  }

  /* =========================================================
     SCROLL — entradas discretas; zoom só nas fotos e nos cards de serviço
     ========================================================= */
  const CLEAR = "transform,translate,rotate,scale"; // devolve o hover para o CSS depois da entrada

  // Padrão: sobe e aparece, sem exagero
  const reveals = $$("[data-reveal]");
  gsap.set(reveals, { opacity: 0, y: 32 });
  ScrollTrigger.batch(reveals, {
    start: "top 88%",
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, { opacity: 1, y: 0, duration: 1, stagger: 0.08, ease: "power3.out", clearProps: CLEAR });
      batch.forEach((el) => {
        if (el.matches(".steps li")) setTimeout(() => el.classList.add("is-in"), 250);
        $$("[data-count]", el).forEach((c) => runCounter(c, 0.2));
      });
    },
  });

  // Quem Somos: cartões de missão/visão/valores se empilham; a palavra grande sobe da máscara
  const stackCards = $$(".stack-card");
  stackCards.forEach((card, i) => {
    const word = $(".sc-word span", card);
    if (word) gsap.fromTo(word, { yPercent: 105 }, { yPercent: 0, duration: 1.2, ease: "expo.out",
      scrollTrigger: { trigger: card, start: "top 75%", once: true } });
    const next = stackCards[i + 1];
    if (!next) return;
    const nextTop = parseFloat(getComputedStyle(next).top) || 0;
    gsap.to(card, { scale: 0.92, "--dim": 1, ease: "none",
      scrollTrigger: { trigger: next, start: "top bottom", end: () => `top ${nextTop}px`, scrub: true, invalidateOnRefresh: true } });
  });

  // Serviços: cartões em 3D. Cada um vem até a tela, para, vira sozinho (frente → verso) e dá lugar ao próximo.
  // A rolagem "encaixa" em cada parada (frente e verso) e há setas para quem prefere clicar.
  const d3 = $("#d3");
  if (d3) {
    const cards = $$(".d3-card", d3);
    const inners = cards.map((c) => $(".d3-inner", c));
    const n = cards.length;
    const intro = $(".d3-intro", d3), countEl = $("#d3Count"), nameEl = $("#d3Name"), bar = $("#d3Bar");
    const D = 1400;                         // distância em profundidade entre cartões
    const P0 = -1, P1 = n - 1 + 0.3;         // p = -1: só o título; p = i: cartão i em foco
    const toProg = (p) => (p - P0) / (P1 - P0);
    const stops = [0];                       // paradas: título, e frente/verso de cada cartão
    const flip = !d3.classList.contains("d3--mc");   // cartões de serviço (que abrem no hover) não viram
    for (let i = 0; i < n; i++) { if (flip) stops.push(toProg(i - 0.25), toProg(i + 0.25)); else stops.push(toProg(i)); }
    const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    const clamp01 = (x) => Math.max(0, Math.min(1, x));
    let active = -1;
    const prevBtn = $('.d3-btn[data-dir="-1"]', d3), nextBtn = $('.d3-btn[data-dir="1"]', d3);
    d3.classList.add("is-3d");
    // garante que o palco nunca fique "rolado por dentro" (navegadores sem overflow: clip)
    const stage = $(".d3-stage", d3);
    stage.addEventListener("scroll", () => { if (stage.scrollTop || stage.scrollLeft) { stage.scrollTop = 0; stage.scrollLeft = 0; } });

    const render = (prog) => {
      const p = P0 + prog * (P1 - P0);
      const spread = innerWidth < 760 ? innerWidth * 0.04 : Math.min(innerWidth * 0.19, 310);
      cards.forEach((card, i) => {
        const side = i % 2 ? 1 : -1;
        const t = p - i;
        let z, o;
        if (t < -0.35) { z = ((t + 0.35) / 0.65) * D; o = 1 + z / (D * 2.6); }       // chegando
        else if (t <= 0.35) { z = 0; o = 1; }                                        // parado em foco
        else { z = ((t - 0.35) / 0.65) * D * 0.7; o = 1 - (t - 0.35) / 0.35; }       // indo embora
        o = clamp01(o) * clamp01((p + 0.8) / 0.2);                                    // só depois do título
        o *= clamp01((t + 1.6) / 0.3);    // só o cartão em foco e o próximo aparecem (sem pedaços de cartões lá atrás)
        card.style.opacity = o;
        card.style.visibility = o < 0.01 ? "hidden" : "visible";
        card.style.transform = `translate(-50%, -50%) translate3d(${side * spread}px, ${side * -12}px, ${z}px) rotateY(${-side * 10}deg)`;
        if (flip) inners[i].style.transform = `rotateY(${ease((t + 0.12) / 0.24) * 180}deg)`;  // vira no meio da parada
        card.style.pointerEvents = Math.abs(t) < 0.35 ? "auto" : "none";
      });
      const io = clamp01((-p - 0.75) / 0.25);
      intro.style.opacity = io;
      intro.style.visibility = io < 0.01 ? "hidden" : "visible";
      intro.style.transform = `translateZ(${Math.min(500, Math.max(0, p + 1) * 600)}px)`;
      const a = Math.max(0, Math.min(n - 1, Math.round(p)));
      if (a !== active) {
        active = a;
        countEl.textContent = `${String(a + 1).padStart(2, "0")} / ${String(n).padStart(2, "0")}`;
        nameEl.textContent = cards[a].dataset.name;
      }
      bar.style.transform = `scaleX(${prog})`;
      if (prevBtn) prevBtn.disabled = prog < 0.01;
      if (nextBtn) nextBtn.disabled = prog > stops[stops.length - 1] - 0.005;
    };

    // No celular (toque) não há encaixe: o encaixe brigava com o dedo e puxava a página sozinho depois de cada toque.
    // A rolagem fica livre e os cartões seguem o dedo; no computador o encaixe continua.
    const isTouch = matchMedia("(hover: none) and (pointer: coarse)").matches;
    const st = ScrollTrigger.create({
      trigger: d3, start: "top top", end: "bottom bottom",
      onUpdate: (self) => render(self.progress), onRefresh: (self) => render(self.progress),
      // encaixa na parada seguinte no sentido da rolagem, sem "pular" paradas por embalo
      snap: isTouch ? false : {
        snapTo: (v, self) => {
          const cur = self.progress;
          const here = stops.find((s) => Math.abs(s - cur) < 0.012);
          if (here !== undefined) return here;                       // já está numa parada: fica
          return self.direction > 0
            ? (stops.find((s) => s > cur) ?? stops[stops.length - 1])  // rolou para baixo: próxima parada
            : ([...stops].reverse().find((s) => s < cur) ?? 0);       // rolou para cima: parada anterior
        },
        inertia: false, duration: { min: 0.3, max: 0.8 }, delay: 0.12, ease: "power2.inOut",
      },
    });

    const goTo = (prog) => {
      const y = st.start + prog * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: "smooth" });
    };
    $$(".d3-btn", d3).forEach((btn) => btn.addEventListener("click", () => {
      const cur = st.progress, dir = +btn.dataset.dir;
      const target = dir > 0 ? stops.find((s) => s > cur + 0.004) : [...stops].reverse().find((s) => s < cur - 0.004);
      if (target !== undefined) goTo(target);
    }));
    render(0);
  }

  // Home: o topo fica preso e recua enquanto o bloco escuro sobe por cima (transição para o 2º bloco)
  const trio = $("#trio"), topo = $("#topo");
  if (trio && topo) {
    ScrollTrigger.create({ trigger: topo, start: "bottom bottom", end: () => "+=" + innerHeight, pin: true, pinSpacing: false });
    gsap.fromTo(topo, { scale: 1, "--dim": 0 }, { scale: 0.9, "--dim": 0.65, ease: "none", transformOrigin: () => `50% ${Math.max(35, 100 - (innerHeight * 0.65) / topo.offsetHeight * 100)}%`,
      scrollTrigger: { trigger: trio, start: "top bottom", end: "top top", scrub: true } });
    gsap.fromTo(".trio-panel",
      { clipPath: "inset(0% 6% 0% 6% round 72px 72px 0px 0px)" },
      { clipPath: "inset(0% 0% 0% 0% round 40px 40px 0px 0px)", ease: "none",
        scrollTrigger: { trigger: trio, start: "top bottom", end: "top 15%", scrub: true } });
    gsap.fromTo(".trio-kicker", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: ".trio-head", start: "top 85%", once: true } });
    gsap.fromTo(".trio-title .tw > span", { yPercent: 115 }, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.12,
      scrollTrigger: { trigger: ".trio-title", start: "top 85%", once: true } });
    gsap.fromTo(".tcard", { y: 140, rotateX: -22, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1, duration: 1.3, ease: "expo.out", stagger: 0.12,
      clearProps: "transform", scrollTrigger: { trigger: ".trio-cards", start: "top 88%", once: true } });
    gsap.fromTo(".trio-cta", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: ".trio-cta", start: "top 92%", once: true } });
  }

  // Home, serviços (computador): a seção fica presa e a rolagem leva os painéis para o lado, parando em cada serviço.
  const hsSec = $("#hs"), hsTrack = $("#hsTrack"), hsView = $("#hsViewport");
  if (HS_SCROLL && hsSec && hsTrack && hsView) {
    const bar = $("#hsBar");
    const panelW = () => hsTrack.firstElementChild.getBoundingClientRect().width;
    const dist = () => Math.max(0, hsTrack.scrollWidth - hsView.clientWidth);
    hsTrack.style.transition = "none";
    $$("img", hsTrack).forEach((img) => (img.loading = "eager"));
    const tween = gsap.to(hsTrack, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: hsSec, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        // para em cada painel
        snap: {
          snapTo: (v) => {
            const d = dist(), w = panelW();
            if (!d || !w) return v;
            const pts = [];
            for (let x = 0; x < d - 1; x += w) pts.push(x / d);
            pts.push(1);
            return pts.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
          },
          duration: { min: 0.25, max: 0.7 }, delay: 0.12, ease: "power2.inOut",
        },
        onUpdate: (self) => { if (bar) bar.style.transform = `scaleX(${self.progress})`; },
      },
    });
    const st = tween.scrollTrigger;
    // Seta e "Ver o próximo serviço": rolam até o próximo painel; no último, seguem para a próxima seção
    const goNext = () => {
      const w = panelW(), cur = Math.max(0, (lenis ? lenis.scroll : scrollY) - st.start);
      const target = cur >= dist() - 4 ? st.end + 2 : st.start + Math.min(dist(), (Math.floor(cur / w + 0.05) + 1) * w);
      if (lenis) lenis.scrollTo(target, { duration: 1.1 }); else window.scrollTo({ top: target, behavior: "smooth" });
    };
    $("#hsNext")?.addEventListener("click", goNext);
    $$("[data-hs-next]").forEach((b) => b.addEventListener("click", goNext));
  }

  // Zoom: fotos entram "de perto" e abrem (zoom-out) conforme a rolagem
  $$("[data-zoom] img").forEach((img) => {
    gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom 50%", scrub: true } });
  });

  // Foto do hero com leve parallax ao rolar (como antes)
  if ($("#heroMedia > img")) gsap.to("#heroMedia > img", { yPercent: 8, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Hero V1 (antiga) x V2 (nova): o botão troca com uma varredura dourada; a escolha fica na sessão.
  const heroStage = $("#topo.hero--stage"), heroSwitch = $("#heroSwitch"), heroSwap = $("#heroSwap");
  if (heroStage && heroSwitch && heroSwap) {
    const setV = (v) => {
      heroStage.dataset.v = v;
      const other = v === "1" ? "2" : "1";
      heroSwitch.textContent = "V" + other;
      heroSwitch.setAttribute("aria-label", "Trocar para a hero V" + other);
      try { sessionStorage.setItem("skHeroV", v); } catch (e) {}
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    let saved = "1";
    try { saved = sessionStorage.getItem("skHeroV") || "1"; } catch (e) {}
    setV(saved === "2" ? "2" : "1");
    let busy = false;
    heroSwitch.addEventListener("click", () => {
      if (busy) return;
      const next = heroStage.dataset.v === "1" ? "2" : "1";
      if (reduceMotion) { setV(next); return; }
      busy = true;
      $("#heroSwapLabel").textContent = "V" + next;
      heroSwap.style.visibility = "visible";
      const ease = "cubic-bezier(.65,0,.35,1)";
      heroSwap.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }], { duration: 550, easing: ease, fill: "forwards" })
        .finished.then(() => {
          setV(next);
          const items = $$(".hero-copy > *, .hero-strip", heroStage);
          setTimeout(() => {
            heroSwap.animate([{ clipPath: "inset(0 0 0 0%)" }, { clipPath: "inset(0 0 0 100%)" }], { duration: 650, easing: ease, fill: "forwards" })
              .finished.then(() => { heroSwap.style.visibility = "hidden"; busy = false; });
            items.forEach((el, i) => el.animate([{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
              { duration: 800, delay: 200 + i * 70, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }));
          }, 180);
        });
    });
  }

  // Hero: pontos de luz bem fracos espalhados no fundo, piscando devagar em tempos diferentes
  $$(".hero-glow").forEach((g) => {
    const n = innerWidth < 700 ? 18 : 36;
    for (let i = 0; i < n; i++) {
      const b = document.createElement("b");
      const ouro = Math.random() < 0.45;
      b.style.cssText = "left:" + (Math.random() * 100).toFixed(2) + "%;top:" + (Math.random() * 100).toFixed(2) + "%;" +
        "--s:" + (1.5 + Math.random() * 2).toFixed(1) + "px;--o:" + (0.25 + Math.random() * 0.35).toFixed(2) + ";" +
        "--c:" + (ouro ? "rgba(250,190,33,.9)" : "rgba(255,255,255,.85)") + ";" +
        "--d:" + (4 + Math.random() * 5).toFixed(1) + "s;--atraso:" + (-Math.random() * 9).toFixed(1) + "s";
      g.appendChild(b);
    }
  });

  // Hero: a palavra SEKRON gigante do fundo só aparece num círculo que segue o mouse.
  // No celular aparece onde a pessoa toca e, parada, o círculo passeia devagar sozinho.
  $$(".hero-word").forEach((heroWord) => {
    const host = heroWord.parentElement;
    const canHover = matchMedia("(hover: hover)").matches;
    const target = { x: -999, y: -999 }, pos = { x: -999, y: -999 };
    let shown = 0, want = 0, lastInput = -1e9, onScreen = true;
    const aim = (cx, cy) => {
      const r = host.getBoundingClientRect();
      target.x = cx - r.left; target.y = cy - r.top;
      if (pos.x < -900) { pos.x = target.x; pos.y = target.y; }
      want = 1; lastInput = performance.now();
    };
    // escuta na janela toda e confere se o ponteiro está dentro da hero: assim o efeito não some
    // quando passa por cima de algo fixo (mascote, cookies, botão V1/V2), principalmente no lado direito
    const onMove = (e) => {
      const r = host.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) aim(e.clientX, e.clientY);
      else want = 0;
    };
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("pointerdown", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { want = 0; });
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; }).observe(host);
    const tick = (t) => {
      if (onScreen) {
        if (!canHover && !reduceMotion && t - lastInput > 2000) {
          const r = host.getBoundingClientRect();
          target.x = r.width * (0.5 + 0.38 * Math.sin(t / 2600));
          target.y = r.height * (0.48 + 0.12 * Math.sin(t / 1700));
          if (pos.x < -900) { pos.x = target.x; pos.y = target.y; }
          want = 1;
        }
        const k = reduceMotion ? 1 : 0.14;
        pos.x += (target.x - pos.x) * k; pos.y += (target.y - pos.y) * k;
        shown += (want - shown) * 0.08;
        heroWord.style.setProperty("--x", pos.x.toFixed(1) + "px");
        heroWord.style.setProperty("--y", pos.y.toFixed(1) + "px");
        heroWord.style.opacity = shown.toFixed(3);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // Home: ao rolar, o topo fica parado e o bloco 2 (Sobre) sobe por cima dele com os cantos arredondados;
  // enquanto isso a frase se apaga devagar e o topo escurece (sem encolher, para não abrir borda nas laterais).
  const stageEl = $(".hero--stage");
  if (stageEl && !reduceMotion) {
    document.body.classList.add("has-flood");
    ScrollTrigger.create({ trigger: stageEl, start: "top top", end: () => "+=" + innerHeight, pin: true, pinSpacing: false });
    // início e fim em números: o topo começa no 0 da página e o elemento preso confundiria o cálculo
    gsap.timeline({ scrollTrigger: { start: 0, end: () => innerHeight, scrub: true, invalidateOnRefresh: true } })
      .to($(".hero-copy", stageEl), { y: -60, opacity: 0, ease: "power1.in" }, 0)
      .fromTo(stageEl, { "--dim": 0 }, { "--dim": 0.6, ease: "none" }, 0);
  }
  // Home, "Como funciona": um risco dourado se desenha conforme a rolagem e vai mostrando o caminho entre as etapas,
  // em diagonal e para os lados. Uma bolinha acompanha a ponta do risco e cada etapa acende quando ele chega nela.
  const route = $("#techRoute");
  if (route) {
    const base = $(".route-base", route), line = $(".route-line", route), dot = $(".route-dot", route);
    const head = $(".tech-copy", route), cards = $$(".steps li", route);
    let total = 1, ys = [], marks = [], shown = -1;
    const box = (el, r) => {
      const b = el.getBoundingClientRect(), x = b.left - r.left, y = b.top - r.top - (el.classList.contains("is-on") ? -6 : 0);
      return { l: x, t: y, r: x + b.width, b: y + b.height, cx: x + b.width / 2, cy: y + b.height / 2 };
    };
    // curva de a até b; "v" sai/chega na vertical, "h" na horizontal
    const curve = (a, b, da, db) => {
      const kx = (b.x - a.x) * 0.6, ky = (b.y - a.y) * 0.6;
      const c1 = da === "v" ? [a.x, a.y + ky] : [a.x + kx, a.y];
      const c2 = db === "v" ? [b.x, b.y - ky] : [b.x - kx, b.y];
      return ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
    };
    const build = () => {
      const r = route.getBoundingClientRect(), W = r.width, H = r.height;
      const c = cards.map((el) => box(el, r)), h = box(head, r);
      // pontos do caminho: [ponto, direção de chegada, direção de saída, índice da etapa que acende ali]
      let pts;
      // ["volta", raio, sentido] (sem uso agora): uma volta da guia no ponto anterior
      if (innerWidth > 860) {
        pts = [
          [{ x: h.l + 4, y: -70 }, "h", "h"],
          [{ x: c[0].cx - 60, y: c[0].t }, "v", "v", 0], [{ x: c[0].cx, y: c[0].b }, "v", "v"],
          [{ x: c[1].cx + 40, y: c[1].t }, "v", "v", 1], [{ x: c[1].r, y: c[1].cy }, "h", "h"],
          [{ x: c[2].cx - 40, y: c[2].t }, "v", "v", 2], [{ x: c[2].cx, y: c[2].b }, "v", "v"],
          [{ x: W - 6, y: H - 10 }, "h", "h"],
        ];
      } else {
        // no celular as etapas alternam de lado: a guia toca cada etapa na margem livre e, entre elas,
        // faz uma curva larga e solta de um lado ao outro (sem trecho reto)
        const side = (i) => (i % 2 ? W - 18 : 18);
        pts = [[{ x: W * 0.62, y: h.b + 6 }, "v", "v"]];
        c.forEach((k, i) => {
          pts.push([{ x: side(i), y: k.t + (k.b - k.t) * 0.45 }, "v", "v", i]);
          const nx = c[i + 1];
          if (nx) pts.push([{ x: i % 2 ? W * 0.3 : W * 0.7, y: (k.b + nx.t) / 2 }, "h", "h"]);
        });
        const last = c[c.length - 1];
        pts.push([{ x: W * 0.5, y: Math.min(H, last.b + 70) }, "h", "h"]);
      }
      const f = (n) => n.toFixed(1);
      let prev = pts[0][0], out = pts[0][2];
      let d = `M${f(prev.x)} ${f(prev.y)}`;
      marks = [];
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i];
        if (p[0] === "volta") {
          // círculo logo abaixo do ponto: sai e volta a ele na mesma direção, sem quebra
          const [, R, sw] = p, rx = R * 0.62; // oval: mais alta que larga
          d += ` A${f(rx)} ${R} 0 0 ${sw} ${f(prev.x)} ${f(prev.y + 2 * R)} A${f(rx)} ${R} 0 0 ${sw} ${f(prev.x)} ${f(prev.y)}`;
          continue;
        }
        d += curve(prev, p[0], out, p[1]);
        prev = p[0]; out = p[2];
        if (p[3] !== undefined) { line.setAttribute("d", d); marks[p[3]] = line.getTotalLength(); }
      }
      base.setAttribute("d", d);
      line.setAttribute("d", d);
      total = line.getTotalLength();
      line.style.strokeDasharray = total + " " + total;
      // altura de cada trecho do risco, para a ponta seguir a rolagem
      ys = [];
      let top = -Infinity;
      for (let l = 0; l <= total; l += 4) { top = Math.max(top, line.getPointAtLength(l).y); ys.push(top); }
      shown = -1;
    };
    const lenAtY = (y) => {
      let lo = 0, hi = ys.length - 1;
      if (y <= ys[0]) return 0;
      if (y >= ys[hi]) return total;
      while (lo < hi) { const m = (lo + hi) >> 1; ys[m] < y ? (lo = m + 1) : (hi = m); }
      return Math.min(total, lo * 4);
    };
    const render = (l) => {
      if (Math.abs(l - shown) < 0.3) return;
      shown = l;
      line.style.strokeDashoffset = total - l;
      const p = line.getPointAtLength(l);
      dot.style.transform = `translate(${p.x}px, ${p.y}px)`;
      cards.forEach((el, i) => el.classList.toggle("is-on", l >= marks[i] - 4));
    };
    const still = !hasGsap || reduceMotion;
    const proxy = { l: 0 };
    const go = still ? null : gsap.quickTo(proxy, "l", { duration: 0.7, ease: "power3.out", onUpdate: () => render(proxy.l) });
    const update = () => {
      if (still) return render(total);
      go(lenAtY(innerHeight * 0.6 - route.getBoundingClientRect().top));
    };
    const rebuild = () => { build(); if (still) render(total); else { render(proxy.l); update(); } };
    new ResizeObserver(rebuild).observe(route);
    addEventListener("scroll", update, { passive: true });
    rebuild();
  }
  // Fita dourada: uma faixa larga atravessa a tela numa curva e se desenha devagar conforme a rolagem
  // (da ponta direita para a esquerda); o texto corre por dentro dela, sem parar, enquanto ela está na tela.
  $$("[data-fita]").forEach((wrap) => {
    const svg = $("svg", wrap), band = $(".fita-band", wrap), maskPath = $(".fita-mask", wrap), path = $(".fita-path", wrap);
    const tp = $("textPath", wrap), text = $(".fita-text", wrap);
    const UNIT = wrap.dataset.fita.trim() + " \u2022 ";
    let len = 1, unitLen = 1, offset = 0, visible = false;
    const layout = () => {
      const W = wrap.clientWidth, H = wrap.clientHeight, m = innerWidth <= 760;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const d = m
        ? `M-60 ${H * 0.78} C${W * 0.3} ${H * 0.92} ${W * 0.62} ${H * 0.2} ${W + 60} ${H * 0.26}`
        : `M-80 ${H * 0.74} C${W * 0.32} ${H * 0.9} ${W * 0.64} ${H * 0.18} ${W + 80} ${H * 0.28}`;
      [band, maskPath, path].forEach((p) => p.setAttribute("d", d));
      len = path.getTotalLength();
      [band, maskPath].forEach((p) => (p.style.strokeDasharray = len + " " + len));
      // mede uma repetição do texto e repete o bastante para cobrir a curva inteira
      tp.textContent = UNIT;
      unitLen = text.getComputedTextLength() || 400;
      tp.textContent = UNIT.repeat(Math.ceil(len / unitLen) + 2);
    };
    const setDraw = (p) => [band, maskPath].forEach((el) => (el.style.strokeDashoffset = -len * (1 - p)));
    layout();
    new ResizeObserver(() => { const p = wrap._p ?? 1; layout(); setDraw(p); }).observe(wrap);
    if (!hasGsap || reduceMotion) { setDraw(1); return; }
    setDraw(0);
    wrap._p = 0;
    const prog = { p: 0 };
    gsap.to(prog, { p: 1, ease: "power2.out", onUpdate: () => { wrap._p = prog.p; setDraw(prog.p); },
      scrollTrigger: { trigger: wrap, start: "top 95%", end: "top 35%", scrub: 1.2 } });
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(wrap);
    gsap.ticker.add((t, dt) => {
      if (!visible) return;
      offset = (offset + (dt / 1000) * 68) % unitLen;
      tp.setAttribute("startOffset", -offset);
    });
  });
  // Quem Somos: cada bloco fica preso no alto e o próximo sobe por cima dele; o de baixo recua e escurece de leve.
  // Os números contam quando o bloco chega.
  const abCards = $$(".ab4-card");
  if (abCards.length) {
    if (!hasGsap || reduceMotion) {
      $$(".ab4-card [data-count]").forEach((el) => (el.textContent = fmt(+el.dataset.count)));
    } else {
      abCards.forEach((cardEl, i) => {
        $$("[data-count]", cardEl).forEach((n) => ScrollTrigger.create({ trigger: cardEl, start: "top 80%", once: true, onEnter: () => runCounter(n) }));
        gsap.from(cardEl, { y: 80, rotate: i % 2 ? 2.5 : -2.5, ease: "power3.out", duration: 1,
          scrollTrigger: { trigger: cardEl, start: "top 95%", toggleActions: "play none none reverse" } });
        const next = abCards[i + 1];
        if (!next) return;
        gsap.fromTo(cardEl, { scale: 1, "--shade": 0 }, { scale: 0.92 + i * 0.015, "--shade": 0.15, ease: "none",
          scrollTrigger: { trigger: next, start: "top bottom", end: () => "top " + (parseFloat(getComputedStyle(next).top) || 100), scrub: true } });
      });
    }
  }
})();
