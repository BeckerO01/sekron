import { Star } from "lucide-react";

import { PillButton } from "@/components/ui/hero-01-utils/header";

export type AvatarList = {
  image: string;
  name?: string;
};

type HeroProps = {
  avatarList: AvatarList[];
  whatsapp?: string;
};

export default function HeroSection({
  avatarList,
  whatsapp = "https://wa.me/5541998750995",
}: HeroProps) {
  return (
    <section id="topo" className="relative flex min-h-[80vh] items-center pt-28 pb-12">
      <div className="relative mx-auto w-full max-w-[1240px] px-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
        <h1 className="font-sans text-[2.6rem] font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.6rem]">
          Segurança patrimonial
          <br />
          <span className="font-serif font-normal italic tracking-normal text-[#f3e3b5]">
            24 horas em Curitiba
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
          Há 23 anos, o Grupo Sekron protege empresas, condomínios e famílias com
          vigilância, portaria e monitoramento 24 horas, feitos por equipes treinadas
          e de confiança.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
          <PillButton href={whatsapp} label="Solicitar orçamento" external className="py-2 text-[15px]" />

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2.5">
              {avatarList.map((a, i) => (
                <img
                  key={i}
                  src={a.image}
                  alt={a.name ?? ""}
                  width={38}
                  height={38}
                  className="h-[38px] w-[38px] rounded-full object-cover ring-2 ring-white/80"
                />
              ))}
            </div>
            <div className="text-left">
              <div className="flex gap-0.5" aria-label="5 estrelas">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#fabe21] text-[#fabe21]" />
                ))}
              </div>
              <p className="mt-0.5 text-sm text-white/55">Mais de 1.589 clientes confiam</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
