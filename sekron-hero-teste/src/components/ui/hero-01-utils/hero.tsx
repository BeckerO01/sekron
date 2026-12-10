import { Star } from "lucide-react";

import SpotlightWord from "@/components/ui/hero-01-utils/spotlight-word";

export type AvatarList = {
  image: string;
  name?: string;
};

type HeroProps = {
  avatarList: AvatarList[];
  whatsapp?: string;
};

// chevrons de pontinhos do botão "Solicitar orçamento" (igual ao site original)
const CHEV_DOTS = [[2, 2, 0], [5, 5, .05], [8, 8, .1], [5, 11, .15], [2, 14, .2], [6, 2, .05], [9, 5, .1], [12, 8, .15], [9, 11, .2], [6, 14, .25]];
function Chevrons() {
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="14" height="16" viewBox="0 0 14 16" aria-hidden="true" focusable="false">
          <g fill="#0f0f0f">
            {CHEV_DOTS.map(([x, y, d], j) => (
              <circle key={j} className="am-dot" cx={x} cy={y} r="1" style={{ animationDelay: `${(i * 0.12 + d).toFixed(2)}s` }} />
            ))}
          </g>
        </svg>
      ))}
    </>
  );
}

export default function HeroSection({
  avatarList,
  whatsapp = "https://wa.me/5541998750995",
}: HeroProps) {
  return (
    <section id="topo" className="relative flex min-h-[88vh] items-center pt-32 pb-12">
      <SpotlightWord word="SEKRON" />

      <div className="container relative text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <p className="hero-eyebrow">
          <span className="eyebrow-line" />Nossa família cuidando da sua<span className="eyebrow-line" />
        </p>

        <h1
          className="mx-auto mt-7 max-w-[1100px] font-display font-bold"
          style={{ fontSize: "clamp(44px, 7vw, 104px)", lineHeight: 1.02, letterSpacing: "-.035em" }}
        >
          Segurança patrimonial
          <br />
          24 horas em <span className="gold-text">Curitiba.</span>
        </h1>

        <p className="mx-auto mt-7 max-w-2xl" style={{ fontSize: "clamp(17px, 1.3vw, 19px)", lineHeight: 1.65, color: "rgba(243,241,234,.72)" }}>
          Há 23 anos, o Grupo Sekron protege empresas, condomínios e famílias com
          vigilância, portaria e monitoramento 24 horas, feitos por equipes treinadas
          e de confiança.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
          <a href={whatsapp} className="am-btn" target="_blank" rel="noopener">
            <span className="am-label">Solicitar orçamento</span>
            <span className="am-accent" aria-hidden="true"><Chevrons /></span>
          </a>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {avatarList.map((a, i) => (
                <img
                  key={i}
                  src={a.image}
                  alt={a.name ?? ""}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[#07080a]"
                />
              ))}
            </div>
            <div className="text-left">
              <div className="flex gap-0.5" aria-label="5 estrelas">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#fabe21] text-[#fabe21]" />
                ))}
              </div>
              <p className="mt-0.5 text-sm" style={{ color: "var(--muted)" }}>Mais de 1.589 clientes confiam</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
