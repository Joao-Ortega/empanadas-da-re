"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu, QrCode, ShoppingBag, X } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { useCart } from "./CartProvider";
import { buildWhatsAppUrl } from "@/data/empanadas";

const NAV_LINKS = [
  { href: "/#historia", label: "Nossa História" },
  { href: "/#cardapio", label: "Cardápio" },
  { href: "/#galeria", label: "Galeria" },
  { href: "/#preparo", label: "Como Preparar" },
  { href: "/#entrega", label: "Entrega" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const { itemCount, openDrawer, latestOrder } = useCart();
  const whatsappUrl = buildWhatsAppUrl();

  const showLatestOrderBanner =
    Boolean(latestOrder) &&
    !pathname.startsWith("/pedido/") &&
    !pathname.startsWith("/admin");

  const latestOrderHref = latestOrder
    ? `/pedido/${encodeURIComponent(latestOrder.code)}?t=${encodeURIComponent(latestOrder.accessToken)}`
    : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled || menuOpen
          ? "bg-[#FAF6F0]/95 backdrop-blur-md border-b border-[#E8DFD3] shadow-[0_2px_20px_rgba(31,25,22,0.05)]"
          : "bg-[#FAF6F0]/80 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/#inicio"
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
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#5E534A] transition-colors hover:text-[#9E4735]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={
              itemCount > 0
                ? `Abrir carrinho com ${itemCount} ${itemCount === 1 ? "empanada" : "empanadas"}`
                : "Abrir carrinho"
            }
            className="relative inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#E8DFD3] bg-white px-3 text-sm font-semibold text-[#1F1916] shadow-xs transition-all hover:border-[#C98A3A]/60 hover:bg-[#F3ECE1] cursor-pointer sm:px-3.5"
          >
            <ShoppingBag className="h-4 w-4 text-[#9E4735]" />
            <span className="hidden sm:inline">Carrinho</span>
            {itemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#9E4735] px-1.5 text-[11px] font-bold tabular-nums text-white">
                {itemCount}
              </span>
            )}
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#1F8A4C] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#18713D] hover:shadow-md active:scale-[0.98]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span className="hidden md:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8DFD3] bg-white text-[#1F1916] transition-colors hover:bg-[#F3ECE1] lg:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {showLatestOrderBanner && latestOrder && latestOrderHref && (
        <div className="border-t border-[#E8DFD3]/80 bg-[#1F1916] text-[#FAF6F0]">
          <div className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-xs sm:px-6 sm:text-sm">
            <QrCode className="h-3.5 w-3.5 shrink-0 text-[#D99B4E]" />
            <span className="truncate">
              Último pedido <strong className="text-[#D99B4E]">#{latestOrder.code}</strong>
            </span>
            <Link
              href={latestOrderHref}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FAF6F0]/12 px-2.5 py-0.5 font-semibold text-[#FAF6F0] transition-colors hover:bg-[#FAF6F0]/22"
            >
              <span>Acompanhar status</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      )}

      {menuOpen && (
        <div className="border-t border-[#E8DFD3] bg-[#FAF6F0] lg:hidden">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 sm:px-6" aria-label="Menu mobile">
            {latestOrder && latestOrderHref && (
              <Link
                href={latestOrderHref}
                onClick={() => setMenuOpen(false)}
                className="mb-1 flex items-center justify-between rounded-xl border border-[#C98A3A]/35 bg-[#C98A3A]/10 px-4 py-3 text-sm font-semibold text-[#1F1916]"
              >
                <span className="inline-flex items-center gap-2">
                  <QrCode className="h-4 w-4 text-[#9E4735]" />
                  Acompanhar #{latestOrder.code}
                </span>
                <ArrowRight className="h-4 w-4 text-[#9E4735]" />
              </Link>
            )}
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-base font-medium text-[#1F1916] transition-colors hover:bg-[#F3ECE1] hover:text-[#9E4735]"
              >
                {link.label}
              </Link>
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
