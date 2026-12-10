import { useEffect, useRef } from "react";

type SpotlightWordProps = {
  word?: string;
  /** raio do "holofote" em px */
  radius?: number;
};

/**
 * Palavra gigante no fundo da hero, ocupando 100% da largura.
 * Fica invisível e só aparece num círculo que segue o mouse.
 * No celular: aparece onde a pessoa toca e, parada, passeia devagar sozinha.
 */
export default function SpotlightWord({ word = "SEKRON", radius = 240 }: SpotlightWordProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const host = el?.parentElement;
    if (!el || !host) return;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = matchMedia("(hover: hover)").matches;
    const target = { x: -9999, y: -9999 };
    const pos = { x: -9999, y: -9999 };
    let visible = 0;
    let want = 0;
    let lastInput = 0;
    let raf = 0;

    const set = (cx: number, cy: number) => {
      const r = host.getBoundingClientRect();
      target.x = cx - r.left;
      target.y = cy - r.top;
      if (pos.x < -999) { pos.x = target.x; pos.y = target.y; }
      want = 1;
      lastInput = performance.now();
    };
    const onMove = (e: PointerEvent) => set(e.clientX, e.clientY);
    const onLeave = () => { want = 0; };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onMove);
    host.addEventListener("pointerleave", onLeave);

    const tick = (t: number) => {
      // sem mouse (celular): depois de 2s sem toque, o holofote passeia sozinho
      if (!canHover && !reduce && t - lastInput > 2000) {
        const r = host.getBoundingClientRect();
        target.x = r.width * (0.5 + 0.38 * Math.sin(t / 2600));
        target.y = r.height * (0.48 + 0.12 * Math.sin(t / 1700));
        if (pos.x < -999) { pos.x = target.x; pos.y = target.y; }
        want = 1;
      }
      const k = reduce ? 1 : 0.14;
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      visible += (want - visible) * 0.08;
      el.style.setProperty("--x", `${pos.x}px`);
      el.style.setProperty("--y", `${pos.y}px`);
      el.style.opacity = visible.toFixed(3);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const mask = `radial-gradient(circle ${radius}px at var(--x) var(--y), #000 0%, rgba(0,0,0,.6) 45%, transparent 100%)`;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center opacity-0"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      <svg viewBox="0 0 1000 200" preserveAspectRatio="xMidYMid meet" className="h-auto w-full">
        <defs>
          <linearGradient id="sk-word" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffdd7a" stopOpacity=".55" />
            <stop offset="1" stopColor="#fabe21" stopOpacity=".18" />
          </linearGradient>
        </defs>
        <text
          x="0"
          y="172"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          fill="url(#sk-word)"
          stroke="#fabe21"
          strokeOpacity=".6"
          strokeWidth="1.2"
          style={{ font: "700 220px 'Space Grotesk', system-ui, sans-serif", letterSpacing: "-0.02em" }}
        >
          {word}
        </text>
      </svg>
    </div>
  );
}
