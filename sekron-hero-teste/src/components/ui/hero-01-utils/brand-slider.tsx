import type { LucideIcon } from "lucide-react";

export type BrandList = {
  name: string;
  /** imagem para fundo escuro (opcional: pode usar só o ícone) */
  image?: string;
  /** imagem para fundo claro */
  lightimg?: string;
  icon?: LucideIcon;
};

type BrandSliderProps = {
  brandList: BrandList[];
  title?: string;
};

export default function BrandSlider({ brandList, title }: BrandSliderProps) {
  // lista duplicada para o loop infinito sem "pulo"
  const items = [...brandList, ...brandList];

  return (
    <section id="servicos" className="border-y border-white/5 bg-card/40 py-10">
      {title && (
        <p className="container mb-6 text-center text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </p>
      )}
      <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="flex w-max animate-marquee gap-12 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {items.map((b, i) => {
            const Icon = b.icon;
            return (
              <li
                key={i}
                aria-hidden={i >= brandList.length}
                className="flex shrink-0 items-center gap-3 text-foreground/70 transition-colors hover:text-gold"
              >
                {b.image ? (
                  <img src={b.image} alt={b.name} className="h-8 w-auto" />
                ) : (
                  Icon && <Icon className="h-6 w-6 text-gold" />
                )}
                <span className="whitespace-nowrap font-display text-lg font-medium">{b.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
