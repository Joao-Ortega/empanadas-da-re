"use client";

import { buildWhatsAppUrl } from "@/data/empanadas";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Fazer pedido pelo WhatsApp"
      className="group fixed right-5 bottom-5 z-40 inline-flex items-center gap-2.5 rounded-full bg-[#1F8A4C] p-3.5 text-white shadow-[0_10px_28px_rgba(31,138,76,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#18713D] hover:shadow-[0_14px_32px_rgba(31,138,76,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F8A4C] sm:px-5 sm:py-3.5"
    >
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      <span className="hidden text-sm font-semibold sm:inline">
        Pedir no WhatsApp
      </span>
    </a>
  );
}
