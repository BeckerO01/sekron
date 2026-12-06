/* =========================================================
   Cartão de serviço que se transforma (adaptado do componente React "Reading Morph Card").
   Em repouso: foto escura ocupando o cartão, título no alto, botão de vidro e destaques embaixo.
   No hover (ou foco pelo teclado, ou toque no celular): o cartão fica claro, a foto entra numa
   moldura arredondada que vira carrossel, o título desce e cresce, o botão vai para baixo
   e a descrição aparece por último.

   Como funciona: as duas faces são montadas de verdade, invisíveis, e medidas. Cada camada
   visível é levada de uma caixa à outra por uma mola. Nada é ampliado com transform, então
   foto e texto ficam nítidos. Cada texto tem duas tintas (clara e escura) cortadas na borda
   da moldura, para nunca ficar cinza no meio do caminho.
   ========================================================= */
(() => {
  "use strict";
  const cards = Array.from(document.querySelectorAll("[data-mc]"));
  if (!cards.length) return;

  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (x, a, b) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  // Um passo exato de uma mola criticamente amortecida: sem passar do ponto e reversível no meio.
  const springStep = (x, v, target, omega, dt) => {
    const d = x - target, c = v + omega * d, e = Math.exp(-omega * dt);
    return [target + (d + c * dt) * e, (c - omega * (d + c * dt)) * e];
  };
  const ringOffset = (j, s, n) => j + n * Math.round((s - j) / n) - s;
  const lead = (p, k) => 1 - Math.pow(1 - clamp01(p), k);
  const inkCut = (y, h, fb) => { const cut = Math.min(Math.max(fb - y, 0), h); return [h - cut, cut]; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const R_OUT = 22, INSET = 7, R_IN = R_OUT - INSET, OMEGA = 6, FS_A = 21, FS_B = 28;
  const reducedMq = matchMedia("(prefers-reduced-motion: reduce)");
  const ARROW_L = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3.5 5.5 8l4.5 4.5"/></svg>';
  const ARROW_R = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';

  cards.forEach((card) => {
    // ---- lê o conteúdo escrito no HTML (que também serve de versão sem JavaScript) ----
    const txt = (sel) => (card.querySelector(sel) || {}).textContent?.trim() || "";
    const title = txt("[data-t]"), author = txt("[data-a]"), synopsis = txt("[data-syn]");
    const stats = Array.from(card.querySelectorAll("[data-stats] li")).map((li) => ({
      v: li.querySelector("b").textContent.trim(), l: li.querySelector("span").textContent.trim(), rest: li.hasAttribute("data-rest"),
    }));
    const scenes = Array.from(card.querySelectorAll("[data-scenes] img")).map((i) => ({ src: i.getAttribute("src"), alt: i.alt }));
    const ctaEl = card.querySelector("[data-cta]");
    const cta = { href: ctaEl.getAttribute("href"), label: ctaEl.textContent.trim() };
    const shown = stats.filter((s) => !s.rest);
    const n = Math.max(scenes.length, 1);
    const sb = (s) => `<span class="mc-sv">${esc(s.v)}</span><span class="mc-sl">${esc(s.l)}</span>`;

    card.innerHTML = `
      <div class="mc-ghost mc-ghost-a" aria-hidden="true">
        <div class="mc-head"><div class="mc-headtxt"><span class="mc-t" style="font-size:${FS_A}px">${esc(title)}</span><span class="mc-a">${esc(author)}</span></div><span class="mc-gbtn">${esc(cta.label)}</span></div>
        <div class="mc-gstats">${stats.map((s, i) => `<div style="position:relative">${i ? '<span class="mc-gdiv" style="position:absolute;left:0;top:2px;bottom:2px;width:1px"></span>' : ""}<div class="mc-gstat"><span class="mc-gs">${sb(s)}</span></div></div>`).join("")}</div>
      </div>
      <div class="mc-ghost mc-ghost-b" aria-hidden="true">
        <div class="mc-gframe"></div>
        <div class="mc-body">
          <span class="mc-t" style="font-size:${FS_B}px">${esc(title)}</span><span class="mc-a">${esc(author)}</span>
          <p class="mc-syn">${esc(synopsis)}</p>
          <div class="mc-foot"><div class="mc-gstats">${shown.map((s) => `<div class="mc-gstat"><span class="mc-gs">${sb(s)}</span></div>`).join("")}</div><span class="mc-gbtn">${esc(cta.label)}</span></div>
        </div>
      </div>
      <div class="mc-frame">
        ${scenes.map((sc, j) => `<img class="mc-slide" src="${esc(sc.src)}" alt="${j ? "" : esc(sc.alt)}" loading="lazy" decoding="async" draggable="false">`).join("")}
        <div class="mc-scrim"></div>
        ${n > 1 ? `<div class="mc-ctl" style="opacity:0">
          <button type="button" class="mc-arrow" style="left:10px" aria-label="Foto anterior" data-go="-1">${ARROW_L}</button>
          <button type="button" class="mc-arrow" style="right:10px" aria-label="Próxima foto" data-go="1">${ARROW_R}</button>
          <div class="mc-dots">${scenes.map((_, j) => `<button type="button" class="mc-dot" aria-label="Foto ${j + 1} de ${n}" aria-current="${j ? "false" : "true"}" data-to="${j}"></button>`).join("")}</div>
        </div>` : ""}
      </div>
      <h3 class="mc-live mc-ink" data-l="title" style="z-index:2"><span class="mc-inkl"><span class="mc-t" style="font-size:inherit">${esc(title)}</span></span><span class="mc-inkd" aria-hidden="true"><span class="mc-t" style="font-size:inherit">${esc(title)}</span></span></h3>
      <div class="mc-live mc-ink" data-l="author" style="z-index:2"><span class="mc-inkl"><span class="mc-a" style="margin-top:0">${esc(author)}</span></span><span class="mc-inkd" aria-hidden="true"><span class="mc-a" style="margin-top:0">${esc(author)}</span></span></div>
      <p class="mc-live mc-syn" data-l="syn" style="margin:0;opacity:0;z-index:1">${esc(synopsis)}</p>
      ${stats.map((s) => `<div class="mc-live mc-ink" data-l="stat" style="z-index:2"><span class="mc-inkl">${sb(s)}</span><span class="mc-inkd" aria-hidden="true">${sb(s)}</span></div>`).join("")}
      ${stats.slice(1).map(() => '<div class="mc-live mc-div" data-l="div" style="width:1px;z-index:2" aria-hidden="true"></div>').join("")}
      <div class="mc-btnshadow" aria-hidden="true"></div>
      <a class="mc-btn" href="${esc(cta.href)}" target="_blank" rel="noopener"><span class="mc-glass"></span><span class="mc-solid"></span><span class="mc-bl mc-bl-l">${esc(cta.label)}</span><span class="mc-bl mc-bl-d" aria-hidden="true">${esc(cta.label)}</span></a>`;
    card.classList.add("is-ready");
    card.tabIndex = 0;
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", title);

    const $ = (s) => card.querySelector(s);
    const $$ = (s) => Array.from(card.querySelectorAll(s));
    const ghostA = $(".mc-ghost-a"), ghostB = $(".mc-ghost-b");
    const L = {
      frame: $(".mc-frame"), scrim: $(".mc-scrim"), ctl: $(".mc-ctl"),
      title: $('[data-l="title"]'), author: $('[data-l="author"]'), syn: $('[data-l="syn"]'),
      btn: $(".mc-btn"), btnShadow: $(".mc-btnshadow"), glass: $(".mc-glass"), solid: $(".mc-solid"),
      labelL: $(".mc-bl-l"), labelD: $(".mc-bl-d"),
      slides: $$(".mc-slide"), stats: $$('[data-l="stat"]'), dividers: $$('[data-l="div"]'), dots: $$(".mc-dot"),
    };
    let geo = null;
    const st = { m: 0, mv: 0, s: 0, sv: 0, raf: 0, last: 0 };
    const target = { m: 0, s: 0 };
    let hovered = false, focusOpen = false, tapped = false, index = 0, loadedAll = false;

    // ---- desenha um quadro a partir dos valores atuais da mola ----
    const draw = () => {
      if (!geo) return;
      const m = seg(st.m, 0, 1), s = st.s;
      const mf = lead(m, 1.5), mt = lead(m, 2.4), mb = lead(m, 3);
      const at = (p, k) => ({ x: lerp(p[0].x, p[1].x, k), y: lerp(p[0].y, p[1].y, k), w: lerp(p[0].w, p[1].w, k), h: lerp(p[0].h, p[1].h, k) });
      const place = (el, b) => { el.style.transform = `translate3d(${b.x}px,${b.y}px,0)`; };
      const ink = (el, b, fb) => {
        const c = inkCut(b.y, b.h, fb);
        el.children[0].style.clipPath = `inset(0 -40px ${c[0]}px -40px)`;
        el.children[1].style.clipPath = `inset(${c[1]}px -40px 0 -40px)`;
      };

      const f = at(geo.frame, mf), fb = f.y + f.h;
      place(L.frame, f);
      L.frame.style.width = f.w + "px";
      L.frame.style.height = f.h + "px";
      L.frame.style.borderRadius = lerp(R_OUT + 1, R_IN, mf) + "px";
      L.scrim.style.opacity = String(1 - seg(m, 0, 0.5));
      if (L.ctl) {
        const c = seg(m, 0.9, 1);
        L.ctl.style.opacity = String(c);
        L.ctl.style.pointerEvents = c > 0.6 ? "auto" : "none";
      }
      L.slides.forEach((img, j) => {
        const o = ringOffset(j, s, n), near = Math.abs(o) < 0.999;
        img.style.transform = `translate3d(${near ? o * f.w : 2 * f.w}px,0,0)`;
        img.style.visibility = near ? "visible" : "hidden";
      });

      const t = at(geo.title, mt);
      place(L.title, t);
      L.title.style.width = t.w + 1 + "px";
      L.title.style.fontSize = lerp(FS_A, FS_B, mt) + "px";
      ink(L.title, t, fb);
      const a = at(geo.author, mt);
      place(L.author, a);
      L.author.style.width = a.w + 1 + "px";
      ink(L.author, a, fb);

      const b = at(geo.btn, mb), cut = inkCut(b.y, b.h, fb);
      [L.btn, L.btnShadow].forEach((el) => { place(el, b); el.style.width = b.w + "px"; el.style.height = b.h + "px"; });
      L.btnShadow.style.opacity = String(cut[1] / Math.max(b.h, 1));
      const top = `inset(0 0 ${cut[0]}px 0)`, bottom = `inset(${cut[1]}px 0 0 0)`;
      L.glass.style.clipPath = top; L.labelL.style.clipPath = top;
      L.solid.style.clipPath = bottom; L.labelD.style.clipPath = bottom;

      geo.stats.forEach((p, i) => {
        const el = L.stats[i], r = at(p, m);
        place(el, r);
        el.style.opacity = String(stats[i].rest ? 1 - seg(m, 0, 0.25) : 1);
        ink(el, r, fb);
      });
      geo.dividers.forEach((d, i) => {
        const el = L.dividers[i];
        if (!el) return;
        place(el, d);
        el.style.height = d.h + "px";
        el.style.opacity = String(1 - seg(m, 0, 0.2));
      });
      const sy = seg(m, 0.84, 1);
      L.syn.style.transform = `translate3d(${geo.synopsis.x}px,${geo.synopsis.y + (1 - sy) * 8}px,0)`;
      L.syn.style.width = geo.synopsis.w + "px";
      L.syn.style.opacity = String(sy);
    };

    // ---- mede as duas faces invisíveis ----
    const measure = () => {
      // medidas do layout (offset*), que não mudam com transform: o cartão pode estar inclinado em 3D
      const cr = { width: card.offsetWidth, height: card.offsetHeight };
      if (!cr.width) return;
      const r = (el) => {
        if (!el) return { x: 0, y: 0, w: 0, h: 0 };
        let x = 0, y = 0, e = el;
        while (e && e !== card) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
        return { x, y, w: el.offsetWidth, h: el.offsetHeight };
      };
      const statsA = Array.from(ghostA.querySelectorAll(".mc-gs")).map(r);
      const statsB = Array.from(ghostB.querySelectorAll(".mc-gs")).map(r);
      let bi = 0;
      const pairs = statsA.map((sa, i) => {
        if (stats[i].rest) {
          const prev = statsB[Math.max(bi - 1, 0)] || sa, prevA = statsA[Math.max(i - 1, 0)];
          return [sa, { x: prev.x + (sa.x - prevA.x), y: prev.y, w: sa.w, h: sa.h }];
        }
        return [sa, statsB[bi++] || sa];
      });
      geo = {
        // Em repouso a foto passa 1px da borda, para o fundo do cartão não aparecer no canto arredondado.
        frame: [{ x: -1, y: -1, w: cr.width + 2, h: cr.height + 2 }, r(ghostB.querySelector(".mc-gframe"))],
        title: [r(ghostA.querySelector(".mc-t")), r(ghostB.querySelector(".mc-t"))],
        author: [r(ghostA.querySelector(".mc-a")), r(ghostB.querySelector(".mc-a"))],
        btn: [r(ghostA.querySelector(".mc-gbtn")), r(ghostB.querySelector(".mc-gbtn"))],
        stats: pairs,
        dividers: Array.from(ghostA.querySelectorAll(".mc-gdiv")).map(r),
        synopsis: r(ghostB.querySelector(".mc-syn")),
      };
      draw();
    };

    // ---- laço da mola ----
    const kick = () => {
      if (st.raf) return;
      st.last = 0;
      const step = (now) => {
        const dt = st.last ? Math.min((now - st.last) / 1000, 1 / 30) : 1 / 60;
        st.last = now;
        if (reducedMq.matches) { st.m = target.m; st.mv = 0; st.s = target.s; st.sv = 0; }
        else {
          [st.m, st.mv] = springStep(st.m, st.mv, target.m, OMEGA, dt);
          [st.s, st.sv] = springStep(st.s, st.sv, target.s, 7.5, dt);
        }
        const settled = Math.abs(st.m - target.m) < 5e-4 && Math.abs(st.mv) < 5e-3 && Math.abs(st.s - target.s) < 5e-4 && Math.abs(st.sv) < 5e-3;
        if (settled) { st.m = target.m; st.mv = 0; st.s = target.s; st.sv = 0; }
        draw();
        st.raf = settled ? 0 : requestAnimationFrame(step);
      };
      st.raf = requestAnimationFrame(step);
    };

    const sync = () => {
      const open = hovered || focusOpen || tapped;
      card.dataset.open = open ? "true" : "false";
      if (open && !loadedAll) { loadedAll = true; L.slides.forEach((img) => { img.loading = "eager"; }); }
      target.m = open ? 1 : 0;
      kick();
    };
    const current = () => ((index % n) + n) % n;
    const setIndex = (i) => {
      index = i;
      const c = current();
      L.slides.forEach((img, j) => { img.alt = j === c ? scenes[j].alt : ""; });
      L.dots.forEach((d, j) => d.setAttribute("aria-current", j === c ? "true" : "false"));
      target.s = index;
      kick();
    };
    const go = (d) => setIndex(index + d);
    const goTo = (j) => {
      let d = j - current();
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      setIndex(index + d);
    };

    card.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { hovered = true; sync(); } });
    card.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { hovered = false; sync(); } });
    card.addEventListener("pointerup", (e) => {
      if (e.pointerType === "mouse" || e.target.closest("a,button")) return;
      tapped = !tapped; sync();
    });
    card.addEventListener("click", (e) => {
      const b = e.target.closest("[data-go],[data-to]");
      if (!b) return;
      if (b.dataset.go) go(Number(b.dataset.go)); else goTo(Number(b.dataset.to));
    });
    card.addEventListener("focusin", (e) => {
      let visible = true;
      try { visible = e.target.matches(":focus-visible"); } catch (_) {}
      if (visible) { focusOpen = true; sync(); }
    });
    card.addEventListener("focusout", (e) => { if (!card.contains(e.relatedTarget)) { focusOpen = false; sync(); } });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { focusOpen = false; tapped = false; sync(); return; }
      if (card.dataset.open !== "true") return;
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    });
    // Um toque fora fecha o cartão aberto pelo toque.
    document.addEventListener("pointerdown", (e) => { if (tapped && !card.contains(e.target)) { tapped = false; sync(); } });

    measure();
    const ro = new ResizeObserver(() => measure());
    ro.observe(card);
    [ghostA, ghostB].forEach((g) => g.querySelectorAll(".mc-t,.mc-a,.mc-gbtn,.mc-gs,.mc-syn,.mc-gframe").forEach((el) => ro.observe(el)));
    if (document.fonts) {
      document.fonts.ready.then(measure);
      document.fonts.addEventListener("loadingdone", measure);
    }
  });
})();
