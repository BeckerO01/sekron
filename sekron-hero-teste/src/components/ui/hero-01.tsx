import {
  Building2,
  Camera,
  Eye,
  Fingerprint,
  MonitorSmartphone,
  ShieldCheck,
  Sparkles,
  UserRoundCheck,
} from "lucide-react";

import HeroSection from "@/components/ui/hero-01-utils/hero";
import type { NavigationSection } from "@/components/ui/hero-01-utils/header";
import Header from "@/components/ui/hero-01-utils/header";
import BrandSlider, {
  BrandList,
} from "@/components/ui/hero-01-utils/brand-slider";
import type { AvatarList } from "@/components/ui/hero-01-utils/hero";

// Links apontam para o site atual (esta versão é só um teste do hero)
const SITE = "https://sekron.pedroprendim.com";
const WHATSAPP = "https://wa.me/5541998750995";

export default function AgencyHeroSection() {
  // Fotos reais de clientes (depoimentos do site)
  const avatarList: AvatarList[] = [
    { image: "/img/allana-almeida.png", name: "Allana Almeida" },
    { image: "/img/carolina-colin.png", name: "Carolina Colin" },
    { image: "/img/jefferson-ferreira.png", name: "Jefferson Ferreira" },
    { image: "/img/genilda-oliveira.png", name: "Genilda Oliveira" },
  ];

  const navigationData: NavigationSection[] = [
    { title: "Home", href: "#topo", isActive: true },
    { title: "Quem Somos", href: `${SITE}/quem-somos` },
    { title: "Serviços", href: `${SITE}/servicos` },
    { title: "Eventos", href: `${SITE}/eventos` },
    { title: "Contato", href: `${SITE}/contato` },
    { title: "Ouvidoria", href: `${SITE}/ouvidoria` },
  ];

  // A Sekron não tem logos de parceiros no site: o slider mostra os serviços
  const brandList: BrandList[] = [
    { name: "Portaria remota", icon: MonitorSmartphone },
    { name: "Identificação facial", icon: Fingerprint },
    { name: "Monitoramento 24h", icon: Camera },
    { name: "Vigilância armada", icon: ShieldCheck },
    { name: "Portaria 24h", icon: Building2 },
    { name: "Vigia e ronda", icon: Eye },
    { name: "Software condominial", icon: UserRoundCheck },
    { name: "Limpeza e conservação", icon: Sparkles },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* brilhos suaves nas laterais: frio à esquerda, dourado à direita */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-1/3 h-[560px] w-[560px] rounded-full bg-[#1b2a44]/40 blur-[140px]" />
        <div className="absolute -right-40 top-1/3 h-[560px] w-[560px] rounded-full bg-[#fabe21]/[0.07] blur-[140px]" />
        <div className="absolute left-1/2 top-0 h-[300px] w-[700px] -translate-x-1/2 rounded-full bg-white/[0.02] blur-[100px]" />
      </div>

      <Header
        navigationData={navigationData}
        staffHref={`${SITE}/funcionarios/`}
        staffIcon="/img/mascote-rosto.png"
        cta={{ label: "Orçamento", href: WHATSAPP, external: true }}
      />
      <main>
        <HeroSection avatarList={avatarList} whatsapp={WHATSAPP} />
        <BrandSlider brandList={brandList} title="Serviços que protegem empresas e condomínios em Curitiba" />
      </main>
    </div>
  );
}
