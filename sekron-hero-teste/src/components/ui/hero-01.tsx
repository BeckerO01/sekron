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
      <Header
        navigationData={navigationData}
        staffHref={`${SITE}/funcionarios/`}
        staffIcon="/img/mascote-rosto.png"
        clientArea={{ label: "Área do cliente", href: `${SITE}/area-do-cliente` }}
        cta={{ label: "Orçamento", href: WHATSAPP, external: true }}
      />
      <main>
        <HeroSection avatarList={avatarList} whatsapp={WHATSAPP} />
        <BrandSlider brandList={brandList} title="Serviços que protegem empresas e condomínios em Curitiba" />
      </main>
    </div>
  );
}
