import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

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

/** Header igual ao do site original (mesmas classes e estilos) */
export default function Header({
  navigationData,
  logo = "/img/logo.png",
  staffHref,
  staffIcon,
  clientArea,
  cta,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
  }, [open]);

  return (
    <header className={cn("header", scrolled && "is-scrolled")}>
      <div className="container header-inner">
        <a href="/" className="brand" aria-label="Grupo Sekron, página inicial">
          <img src={logo} alt="Grupo Sekron" className="brand-logo" width={52} height={52} />
        </a>
        <nav className="nav" aria-label="Principal" onClick={() => setOpen(false)}>
          {navigationData.map((item) => (
            <a key={item.title} href={item.href} className={cn(item.isActive && "is-active")}>
              {item.title}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          {staffHref && (
            <a href={staffHref} className="staff-btn" aria-label="Área do funcionário" title="Área do funcionário">
              {staffIcon && <img className="staff-ico" src={staffIcon} alt="" width={28} height={28} aria-hidden="true" />}
              <span className="staff-label">Funcionário</span>
            </a>
          )}
          {clientArea && (
            <a href={clientArea.href} className="btn btn--ghost btn--sm" {...ext(clientArea)}>
              {clientArea.label}
            </a>
          )}
          {cta && (
            <a href={cta.href} className="btn btn--gold btn--sm" {...ext(cta)}>
              {cta.label}
            </a>
          )}
          <button
            className="menu-toggle"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
}
