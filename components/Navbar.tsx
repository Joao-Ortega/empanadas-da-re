"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildWhatsAppUrl } from "@/data/empanadas";

const NAV_LINKS = [
  { href: "#historia", label: "Nossa História" },
  { href: "#cardapio", label: "Cardápio" },
  { href: "#galeria", label: "Galeria" },
  { href: "#preparo", label: "Como Preparar" },
  { href: "#entrega", label: "Entrega" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const whatsappUrl = buildWhatsAppUrl();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled || menuOpen
          ? "bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E8DFD3] shadow-[0_2px_20px_rgba(31,25,22,0.05)]"
          : "bg-[#FAF6F0]/80 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#inicio"
          onClick={() => setMenuOpen(false)}
          className="group flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4735] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF6F0] rounded-lg"
        >
          <BrandMark className="h-9 w-9 transition-transform duration-300 group-hover:scale-105" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-[#1F1916] sm:text-xl">
              Empanadas da Rê
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E4735]">
              Artesanais · DF
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#5E534A] transition-colors hover:text-[#9E4735]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#1F8A4C] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#18713D] hover:shadow-md active:scale-[0.98]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>Pedir no WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8DFD3] bg-white text-[#1F1916] transition-colors hover:bg-[#F3ECE1] lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-[#E8DFD3] bg-[#FAF6F0] lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Menu mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#1F1916] transition-colors hover:bg-[#F3ECE1] hover:text-[#9E4735]"
              >
                {link.label}
              </a>
            ))}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#18713D]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Pedir no WhatsApp</span>
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
