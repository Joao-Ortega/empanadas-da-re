"use client";

import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { buildWhatsAppUrl, formatBRL } from "@/data/empanadas";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { itemCount, subtotal, openDrawer } = useCart();

  if (pathname === "/checkout") {
    return null;
  }

  return (
    <div className="fixed right-5 bottom-5 z-40 flex flex-col items-end gap-2.5">
      {itemCount > 0 && (
        <button
          type="button"
          onClick={openDrawer}
          aria-label={`Abrir carrinho com ${itemCount} ${itemCount === 1 ? "empanada" : "empanadas"}`}
          className="inline-flex items-center gap-2.5 rounded-full border border-[#FAF6F0]/20 bg-[#9E4735] px-4 py-3 text-white shadow-[0_10px_28px_rgba(158,71,53,0.42)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#823626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#9E4735] cursor-pointer sm:px-5"
        >
          <ShoppingBag className="h-5 w-5 shrink-0" />
          <span className="text-sm font-semibold tabular-nums">
            {itemCount} · {formatBRL(subtotal)}
          </span>
        </button>
      )}

      <a
        href={buildWhatsAppUrl()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fazer pedido pelo WhatsApp"
        className="group inline-flex items-center gap-2.5 rounded-full bg-[#1F8A4C] p-3.5 text-white shadow-[0_10px_28px_rgba(31,138,76,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#18713D] hover:shadow-[0_14px_32px_rgba(31,138,76,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1F8A4C] sm:px-5 sm:py-3.5"
      >
        <WhatsAppIcon className="h-6 w-6 shrink-0" />
        <span className="hidden text-sm font-semibold sm:inline">
          Pedir no WhatsApp
        </span>
      </a>
    </div>
  );
}
