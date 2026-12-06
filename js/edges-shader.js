/* =========================================================
   Fundo "Moldura": luz com grão de filme que mora só nas bordas do palco, em lóbulos fluidos que correm devagar
   e esticam na direção do ponteiro quando ele chega perto de uma borda. O meio fica preto para o texto.
   Adaptado do roteiro "Moldura — ProfitizeBuild" (WebGL2 puro, sem bibliotecas), com as cores da marca.
   Uso: <section data-edges> — o canvas entra como primeiro filho, atrás do conteúdo.
   ========================================================= */
(() => {
  "use strict";

  // As cores da rampa (de fora para dentro da luz). Os nomes são os papéis no shader.
  const COLORS = {
    anil: "#c98400",  // dourado queimado: a luz rasa
    coral: "#fabe21", // o dourado da marca
    gelo: "#fff1d6",  // creme: onde a luz é mais funda
  };

  const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

  const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_hover;
uniform vec3 u_anil;
uniform vec3 u_coral;
uniform vec3 u_gelo;
out vec4 o;

const float THICK = 0.24;  // até onde a luz avança no trecho mais forte, em frações do lado menor
const float BAND = 0.4;    // largura da rampa: luz rasa fica na cor de fora, funda chega à mais clara
const float SOFT = 0.5;    // transição entre as cores (0 = degrau, 1 = gradiente)
const float GRAIN = 0.32;  // quanto o grão espalha os pixels entre as faixas

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float noise3(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v / 0.875;
}
float grain(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 4096);
  uint h = (q.x * 1597334677u) ^ (q.y * 3812015801u);
  h = (h ^ (h >> 16u)) * 0x45d9f3bu;
  h ^= h >> 16u;
  return float(h) / 4294967295.0;
}

void main() {
  float m = min(u_res.x, u_res.y);
  vec2 size = u_res / m;
  vec2 p = gl_FragCoord.xy / m;
  float t = u_time * 0.06;

  // distância até a borda mais próxima, cantos arredondados por um mínimo suave; a luz avança menos
  // nas bordas que encostam no texto: em cima e embaixo no desktop, nas laterais no celular
  float asp = size.x / size.y;
  vec2 d2 = min(p, size - p) * vec2(mix(1.0, 1.7, smoothstep(0.95, 0.6, asp)), mix(1.0, 1.6, smoothstep(1.1, 1.9, asp)));
  float k = 0.08;
  float h = clamp(0.5 + 0.5 * (d2.y - d2.x) / k, 0.0, 1.0);
  float edge = mix(d2.y, d2.x, h) - k * h * (1.0 - h);

  // espessura fluida: trechos da borda apagam de vez, em outros a luz avança
  vec2 q = p * 1.3;
  vec2 w = vec2(noise3(q + vec2(0.0, t)), noise3(q + vec2(5.2, -t * 0.8)));
  float n = noise3(q + 1.8 * w + vec2(t * 0.7, -t * 0.4));
  float thick = THICK * smoothstep(0.3, 0.85, n);

  // ponteiro perto da borda: a luz estica até ele
  vec2 md = p - u_mouse * size;
  thick += 0.3 * u_hover * exp(-dot(md, md) * 6.0);

  float shape0 = clamp((thick - edge) / BAND, 0.0, 1.0);
  float shape = shape0 + GRAIN * (grain(gl_FragCoord.xy) - 0.5);

  // rampa de 4 cores sobre o fundo
  float s = clamp(shape - 0.125, 0.0, 1.0);
  float alpha = smoothstep(0.0, SOFT, clamp(s * 4.0, 0.0, 1.0));
  float x = s * 3.0;
  float lo = 0.5 - 0.5 * SOFT, hi = 0.5 + 0.5 * SOFT;
  vec3 col = u_anil;
  col = mix(col, u_coral, smoothstep(lo, hi, clamp(x, 0.0, 1.0)));
  col = mix(col, u_gelo, smoothstep(lo, hi, clamp(x - 1.0, 0.0, 1.0)));
  col = mix(col, u_anil, smoothstep(lo, hi, clamp(x - 2.0, 0.0, 1.0)));
  // o escuro fica escuro: o grão não leva pontos claros para longe da luz
  col *= alpha * smoothstep(0.0, 0.3, shape0);
  o = vec4(col, 1.0);
}`;

  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

  function mount(el) {
    const canvas = document.createElement("canvas");
    canvas.className = "edges-canvas";
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
    if (!gl) { el.classList.add("no-gl"); return { dispose() {} }; }

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (err) {
      console.warn("Fundo das bordas desligado:", err);
      el.classList.add("no-gl");
      return { dispose() {} };
    }
    el.prepend(canvas);
    gl.useProgram(prog);
    gl.bindVertexArray(gl.createVertexArray());
    const U = {};
    ["u_res", "u_time", "u_mouse", "u_hover", "u_anil", "u_coral", "u_gelo"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    gl.uniform3fv(U.u_anil, hex(COLORS.anil));
    gl.uniform3fv(U.u_coral, hex(COLORS.coral));
    gl.uniform3fv(U.u_gelo, hex(COLORS.gelo));

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    let hover = 0, hoverT = 0, raf = 0, last = 0, start = performance.now(), visible = true;

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(el.clientWidth * dpr)), h = Math.max(1, Math.round(el.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
    };
    const draw = (time) => {
      gl.uniform2f(U.u_res, canvas.width, canvas.height);
      gl.uniform1f(U.u_time, time);
      gl.uniform2f(U.u_mouse, mouse.x, mouse.y);
      gl.uniform1f(U.u_hover, hover);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = now - last;
      if (dt < 31) return; // teto de 30 quadros por segundo
      const fps = 1000 / Math.min(dt, 100);
      last = now;
      const kp = 1 - Math.pow(0.94, 60 / fps), kh = 1 - Math.pow(0.96, 60 / fps);
      mouse.x += (mouse.tx - mouse.x) * kp;
      mouse.y += (mouse.ty - mouse.y) * kp;
      hover += (hoverT - hover) * kh;
      draw((now - start) / 1000);
    };
    const play = () => { if (!raf && !reduced && visible) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const still = () => { mouse.x = mouse.tx; mouse.y = mouse.ty; hover = hoverT; draw(18); };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
      hoverT = 1;
      if (reduced) still();
    };
    const onLeave = () => { hoverT = 0; if (reduced) still(); };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);

    const ro = new ResizeObserver(() => { resize(); if (reduced) still(); });
    ro.observe(el);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : stop(); }, { rootMargin: "100px" });
    io.observe(el);
    resize();
    if (reduced) still(); else { draw(0); play(); }

    return {
      dispose() {
        stop();
        ro.disconnect();
        io.disconnect();
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      },
    };
  }

  window.SekronEdges = { mount };
  document.querySelectorAll("[data-edges]").forEach((el) => { el._edges = mount(el); });
})();
