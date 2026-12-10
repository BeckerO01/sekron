import { ArrowUpRight, Menu } from "lucide-react";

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
  cta?: HeaderAction;
};

const ext = (a?: HeaderAction) =>
  a?.external ? { target: "_blank", rel: "noopener" } : {};

/** Botão claro em pílula com círculo escuro e seta (estilo do print) */
export function PillButton({
  href,
  label,
  external,
  className,
}: HeaderAction & { className?: string }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      className={cn(
        "group inline-flex items-center gap-3 rounded-full bg-[#e9e7e2] py-1.5 pl-5 pr-1.5 text-sm font-medium text-neutral-900 ring-2 ring-white/10 transition-colors hover:bg-white",
        className,
      )}
    >
      {label}
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b0b0c] text-white transition-transform duration-300 group-hover:rotate-45">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </a>
  );
}

export default function Header({
  navigationData,
  logo = "/img/logo.png",
  staffHref,
  staffIcon,
  cta,
}: HeaderProps) {
  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between gap-4 px-6 lg:px-10">
        <a href="/" aria-label="Grupo Sekron, página inicial" className="shrink-0">
          <img src={logo} alt="Grupo Sekron" width={48} height={48} className="h-11 w-11" />
        </a>

        {/* Nav em pílula, no centro */}
        <NavigationMenu className="absolute left-1/2 hidden -translate-x-1/2 lg:flex">
          <NavigationMenuList className="space-x-0 rounded-full bg-white/[0.08] p-0.5 ring-1 ring-white/5">
            {navigationData.map((item) => (
              <NavigationMenuItem key={item.title}>
                <NavigationMenuLink
                  href={item.href}
                  active={item.isActive}
                  className={cn(
                    "inline-flex h-7 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium text-white/55 transition-colors hover:text-white",
                    item.isActive && "bg-[#0b0b0c] text-white",
                  )}
                >
                  {item.title}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="flex items-center gap-3">
          {staffHref && (
            <a
              href={staffHref}
              title="Área do funcionário"
              aria-label="Área do funcionário"
              className="hidden h-10 w-10 items-center justify-center rounded-full bg-white/[0.08] ring-1 ring-white/5 transition-transform hover:scale-105 sm:flex"
            >
              {staffIcon && <img src={staffIcon} alt="" width={26} height={26} className="h-6 w-6" />}
            </a>
          )}
          {cta && <PillButton {...cta} className="hidden sm:inline-flex" />}

          {/* Menu celular */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full lg:hidden" aria-label="Abrir menu">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="border-white/10 bg-[#0b0b0c]">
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
                      "rounded-btn px-3 py-3 text-lg font-medium text-white/70 hover:bg-white/5 hover:text-white",
                      item.isActive && "text-white",
                    )}
                  >
                    {item.title}
                  </a>
                ))}
              </nav>
              <div className="mt-8 flex flex-col gap-3">
                {staffHref && (
                  <Button asChild variant="outline" className="border-white/15 bg-transparent">
                    <a href={staffHref}>Área do funcionário</a>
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
