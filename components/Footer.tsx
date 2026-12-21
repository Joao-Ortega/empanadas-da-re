import Link from "next/link";
import { MapPin } from "lucide-react";
import { BrandMark } from "./BrandMark";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { buildWhatsAppUrl } from "@/data/empanadas";

const FOOTER_LINKS = [
  { href: "/#historia", label: "Nossa História" },
  { href: "/#cardapio", label: "Cardápio" },
  { href: "/#galeria", label: "Galeria" },
  { href: "/#preparo", label: "Como Preparar" },
  { href: "/#entrega", label: "Entrega" },
  { href: "/checkout", label: "Checkout" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#2E2521] bg-[#1F1916] text-[#D8CEC2]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-start">
          <div className="md:col-span-5">
            <Link href="/#inicio" className="inline-flex items-center gap-3">
              <BrandMark className="h-10 w-10" />
              <div className="flex flex-col leading-none">
                <span className="font-display text-xl font-bold text-[#FAF6F0]">
                  Empanadas da Rê
                </span>
                <span className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#D99B4E]">
                  Artesanais · Receita de Família
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#BFB3A6]">
              Autênticas empanadas argentinas feitas à mão, com massa leve e
              recheio generoso. Entregues congeladas para levar carinho e sabor à
              sua mesa.
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#D8CEC2]">
              <MapPin className="h-3.5 w-3.5 text-[#D99B4E]" />
              <span>Paranoá · Brasília, DF</span>
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D99B4E]">
              Navegação
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#CFC4B7] transition-colors hover:text-[#FAF6F0]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#D99B4E]">
              Faça sua encomenda
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#BFB3A6]">
              Fale diretamente com a Rê para consultar sabores disponíveis e
              combinar a entrega no DF e Entorno.
            </p>
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1F8A4C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#18713D]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Pedir pelo WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#2E2521] pt-6 text-xs text-[#9E9184] sm:flex-row">
          <p>© {year} Empanadas da Rê. Feitas com carinho em Brasília.</p>
          <p>Pix direto taxa zero · Atendimento pelo WhatsApp</p>
        </div>
      </div>
    </footer>
  );
}
