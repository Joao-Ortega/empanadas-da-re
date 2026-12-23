"use client";

import { usePathname } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { formatBRL } from "@/data/empanadas";
import { useCart } from "./CartProvider";

export function FloatingWhatsApp() {
  const pathname = usePathname();
  const { itemCount, subtotal, meetsMinimumOrder, openDrawer } = useCart();

  if (pathname === "/checkout" || itemCount === 0) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={openDrawer}
      aria-label={`Abrir carrinho com ${itemCount} ${itemCount === 1 ? "empanada" : "empanadas"}`}
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#FAF6F0]/20 bg-[#9E4735] px-5 py-3.5 text-white shadow-[0_10px_28px_rgba(158,71,53,0.42)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#823626] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#9E4735] cursor-pointer"
    >
      <ShoppingBag className="h-5 w-5 shrink-0" />
      <span className="text-sm font-semibold tabular-nums">
        {meetsMinimumOrder ? "Finalizar" : "Carrinho"} · {itemCount} (
        {formatBRL(subtotal)})
      </span>
    </button>
  );
}
