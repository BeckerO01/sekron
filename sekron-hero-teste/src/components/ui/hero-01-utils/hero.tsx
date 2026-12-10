import { ArrowRight, MessageCircle, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

export type AvatarList = {
  image: string;
  name?: string;
};

type HeroProps = {
  avatarList: AvatarList[];
  heroImage?: string;
  assistantImage?: string;
  whatsapp?: string;
};

export default function HeroSection({
  avatarList,
  heroImage = "/img/hero-vigilante.jpg",
  assistantImage = "/img/mauricio.webp",
  whatsapp = "https://wa.me/5541998750995",
}: HeroProps) {
  return (
    <section id="topo" className="relative overflow-hidden pt-28 lg:pt-36">
      {/* brilho dourado de fundo */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]"
      />

      <div className="container relative grid items-center gap-12 pb-16 lg:grid-cols-[1.1fr_.9fr] lg:pb-24">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="mb-6 inline-flex items-center gap-2 rounded-btn border border-gold/25 bg-gold/5 px-3 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-gold">
            <ShieldCheck className="h-4 w-4" /> Nossa família cuidando da sua
          </p>

          <h1 className="font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            Segurança patrimonial
            <br />
            24 horas em <span className="text-gold">Curitiba.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Há 23 anos, o Grupo Sekron protege empresas, condomínios e famílias com
            vigilância, portaria e monitoramento 24 horas, feitos por equipes treinadas
            e de confiança.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="group font-semibold">
              <a href={whatsapp} target="_blank" rel="noopener">
                Solicitar orçamento
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/15 bg-transparent">
              <a href="#servicos">Conheça os serviços</a>
            </Button>
          </div>

          {/* prova social */}
          <div className="mt-10 flex items-center gap-4">
            <div className="flex -space-x-3">
              {avatarList.map((a, i) => (
                <img
                  key={i}
                  src={a.image}
                  alt={a.name ?? ""}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-full border-2 border-background object-cover"
                />
              ))}
            </div>
            <div className="text-sm leading-tight">
              <p className="font-display text-lg font-semibold text-foreground">+1.589 clientes</p>
              <p className="text-muted-foreground">confiam na Sekron</p>
            </div>
          </div>
        </div>

        {/* imagem + cartão do Maurício */}
        <div className="relative mx-auto w-full max-w-md animate-in fade-in zoom-in-95 duration-700 lg:max-w-none">
          <div className="overflow-hidden rounded-[28px] border border-white/10">
            <img
              src={heroImage}
              alt="Vigilante do Grupo Sekron"
              width={750}
              height={1000}
              className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
            />
          </div>

          <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-btn border border-white/10 bg-card/90 p-3 pr-5 shadow-2xl backdrop-blur-md sm:-left-10">
            <img src={assistantImage} alt="" width={48} height={48} className="h-12 w-12 rounded-full bg-gold/10 object-cover object-top" />
            <div className="text-sm leading-tight">
              <p className="font-semibold">Maurício</p>
              <p className="text-muted-foreground">Assistente virtual, online</p>
            </div>
            <MessageCircle className="ml-2 h-5 w-5 text-gold" />
          </div>

          <div className="absolute -right-3 top-6 rounded-btn border border-white/10 bg-card/90 px-4 py-3 text-sm shadow-2xl backdrop-blur-md sm:-right-6">
            <p className="flex items-center gap-2 font-semibold">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
              Central 24h
            </p>
            <p className="text-muted-foreground">online agora</p>
          </div>
        </div>
      </div>
    </section>
  );
}
