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
  const items = [...brandList, ...brandList];

  return (
    <section id="servicos" className="relative pb-16">
      {title && (
        <div className="mx-auto mb-8 flex max-w-3xl items-center gap-6 px-6">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#fabe21]/30" />
          <p className="text-center text-sm" style={{ color: "var(--muted)" }}>{title}</p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#fabe21]/30" />
        </div>
      )}
      <div className="group relative mx-auto max-w-[1100px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]">
        <ul className="flex w-max animate-marquee gap-14 group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {items.map((b, i) => {
            const Icon = b.icon;
            return (
              <li
                key={i}
                aria-hidden={i >= brandList.length}
                className="flex shrink-0 items-center gap-2.5 text-[#f3f1ea]/50 transition-colors hover:text-[#fabe21]"
              >
                {b.image ? (
                  <img src={b.image} alt={b.name} className="h-7 w-auto opacity-70" />
                ) : (
                  Icon && <Icon className="h-5 w-5 text-[#fabe21]/80" />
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
