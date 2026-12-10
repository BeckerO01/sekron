import { useEffect, useState } from "react";
import { Menu } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export type NavigationSection = {
  title: string;
  href: string;
  isActive?: boolean;
};

export type HeaderAction = {
  label: string;
  href: string;
  external?: boolean;
};

type HeaderProps = {
  navigationData: NavigationSection[];
  logo?: string;
  staffHref?: string;
  staffIcon?: string;
  clientArea?: HeaderAction;
  cta?: HeaderAction;
};

const ext = (a?: HeaderAction) =>
  a?.external ? { target: "_blank", rel: "noopener" } : {};

export default function Header({
  navigationData,
  logo = "/img/logo.png",
  staffHref,
  staffIcon,
  clientArea,
  cta,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-all duration-300",
        scrolled
          ? "border-b border-white/5 bg-background/80 backdrop-blur-md"
          : "bg-transparent",
      )}
    >
      <div className="container flex h-20 items-center justify-between gap-4">
        <a href="/" aria-label="Grupo Sekron, página inicial" className="shrink-0">
          <img src={logo} alt="Grupo Sekron" width={52} height={52} className="h-12 w-12" />
        </a>

        {/* Menu desktop */}
        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList>
            {navigationData.map((item) => (
              <NavigationMenuItem key={item.title}>
                <NavigationMenuLink
                  href={item.href}
                  active={item.isActive}
                  className={cn(
                    "inline-flex h-9 items-center rounded-btn px-4 text-sm font-medium text-foreground/75 transition-colors hover:text-gold",
                    item.isActive && "text-gold",
                  )}
                >
                  {item.title}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center gap-2">
          {staffHref && (
            <a
              href={staffHref}
              title="Área do funcionário"
              aria-label="Área do funcionário"
              className="hidden items-center gap-2 rounded-btn px-2 py-1.5 text-sm text-foreground/80 transition-transform hover:scale-105 hover:text-gold sm:inline-flex"
            >
              {staffIcon && <img src={staffIcon} alt="" width={28} height={28} className="h-7 w-7" />}
              <span className="hidden xl:inline">Funcionário</span>
            </a>
          )}
          {clientArea && (
            <Button asChild variant="outline" size="sm" className="hidden border-white/15 bg-transparent md:inline-flex">
              <a href={clientArea.href} {...ext(clientArea)}>{clientArea.label}</a>
            </Button>
          )}
          {cta && (
            <Button asChild size="sm" className="hidden font-semibold sm:inline-flex">
              <a href={cta.href} {...ext(cta)}>{cta.label}</a>
            </Button>
          )}

          {/* Menu celular */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="border-white/10 bg-background">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-3">
                  <img src={logo} alt="" className="h-9 w-9" /> Grupo Sekron
                </SheetTitle>
                <SheetDescription>Nossa família cuidando da sua.</SheetDescription>
              </SheetHeader>
              <nav className="mt-8 flex flex-col gap-1" aria-label="Menu">
                {navigationData.map((item) => (
                  <a
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "rounded-btn px-3 py-3 text-lg font-medium hover:bg-accent",
                      item.isActive && "text-gold",
                    )}
                  >
                    {item.title}
                  </a>
                ))}
              </nav>
              <div className="mt-8 flex flex-col gap-3">
                {staffHref && (
                  <Button asChild variant="outline" className="border-white/15">
                    <a href={staffHref}>Área do funcionário</a>
                  </Button>
                )}
                {clientArea && (
                  <Button asChild variant="outline" className="border-white/15">
                    <a href={clientArea.href} {...ext(clientArea)}>{clientArea.label}</a>
                  </Button>
                )}
                {cta && (
                  <Button asChild className="font-semibold">
                    <a href={cta.href} {...ext(cta)}>{cta.label}</a>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
