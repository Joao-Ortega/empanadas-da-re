"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, QrCode, ShoppingBag, Trash2, X } from "lucide-react";
import {
  MIN_ORDER_TOTAL_UNITS,
  MIN_QUANTITY_PER_FLAVOR,
  formatBRL,
} from "@/data/empanadas";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    meetsMinimumOrder,
    missingUnitsForMinimum,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    clearCart,
    recentOrders,
    forgetOrder,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Seu carrinho de compras"
    >
      <div
        className="fixed inset-0 bg-[#1F1916]/60 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF6F0] shadow-[-12px_0_40px_rgba(31,25,22,0.22)]">
        <div className="flex items-center justify-between border-b border-[#E8DFD3] bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#9E4735]" />
            <h2 className="font-display text-xl font-bold text-[#1F1916]">
              Seu Carrinho
            </h2>
            {itemCount > 0 && (
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-[#9E4735] px-2 text-xs font-bold tabular-nums text-white">
                {itemCount}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Fechar carrinho"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E8DFD3] bg-[#FAF6F0] text-[#1F1916] transition-colors hover:bg-[#F3ECE1] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {items.length === 0 ? (
            <div
              className={`flex flex-col items-center justify-center text-center ${
                recentOrders.length > 0 ? "py-6" : "h-full py-12"
              }`}
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F3ECE1] text-[#9E4735]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold text-[#1F1916]">
                Seu carrinho está vazio
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5E534A]">
                Escolha seus sabores salgados e doces favoritos no cardápio para
                montar seu pedido congelado.
              </p>
              <Link
                href="/#cardapio"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#9E4735] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#823626]"
              >
                <span>Explorar o cardápio</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {items.map(({ item, quantity, lineTotal }) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-[#E8DFD3] bg-white p-4 shadow-[0_2px_10px_rgba(31,25,22,0.03)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E4735]">
                        {item.category === "salgada" ? "Salgada" : "Doce"}
                      </p>
                      <h3 className="font-display text-base font-bold text-[#1F1916]">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#5E534A] tabular-nums">
                        {item.priceFormatted} cada
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remover ${item.name} do carrinho`}
                      className="rounded-lg p-1.5 text-[#8A7D72] transition-colors hover:bg-[#F3ECE1] hover:text-[#9E4735] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between border-t border-[#F3ECE1] pt-3">
                    <div className="inline-flex items-center gap-1 rounded-full border border-[#E8DFD3] bg-[#FAF6F0] p-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, quantity - 1)}
                        title={
                          quantity <= MIN_QUANTITY_PER_FLAVOR
                            ? "Remover sabor"
                            : "Diminuir quantidade"
                        }
                        aria-label={
                          quantity <= MIN_QUANTITY_PER_FLAVOR
                            ? `Remover ${item.name} do carrinho`
                            : `Diminuir quantidade de ${item.name}`
                        }
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1F1916] shadow-xs transition-colors hover:bg-[#F3ECE1] cursor-pointer"
                      >
                        {quantity <= MIN_QUANTITY_PER_FLAVOR ? (
                          <Trash2 className="h-3.5 w-3.5 text-[#9E4735]" />
                        ) : (
                          <Minus className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <span className="min-w-7 text-center text-sm font-bold tabular-nums text-[#1F1916]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, quantity + 1)}
                        aria-label={`Aumentar quantidade de ${item.name}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#9E4735] text-white shadow-xs transition-colors hover:bg-[#823626] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <span className="font-display text-base font-bold tabular-nums text-[#1F1916]">
                      {formatBRL(lineTotal)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {recentOrders.length > 0 && (
            <div className="mt-6 rounded-2xl border border-[#E8DFD3] bg-white p-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#9E4735]">
                <QrCode className="h-3.5 w-3.5" />
                <span>Seus pedidos recentes</span>
              </div>
              <ul className="mt-3 space-y-2">
                {recentOrders.map((order) => (
                  <li
                    key={order.code}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#F3ECE1] bg-[#FAF6F0] px-3 py-2"
                  >
                    <Link
                      href={`/pedido/${encodeURIComponent(order.code)}?t=${encodeURIComponent(order.accessToken)}`}
                      onClick={closeDrawer}
                      className="flex min-w-0 flex-1 items-center justify-between gap-2 text-sm font-semibold text-[#1F1916] hover:text-[#9E4735]"
                    >
                      <span className="truncate">#{order.code}</span>
                      <span className="shrink-0 text-xs font-bold tabular-nums text-[#5E534A]">
                        {formatBRL(order.total)}
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => forgetOrder(order.code)}
                      aria-label={`Remover pedido ${order.code} dos atalhos`}
                      className="rounded-md p-1 text-[#9E9184] transition-colors hover:bg-white hover:text-[#9E4735] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E8DFD3] bg-white px-5 py-5 sm:px-6">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-[#5E534A]">
                Subtotal ({itemCount}{" "}
                {itemCount === 1 ? "empanada" : "empanadas"})
              </span>
              <span className="font-display text-2xl font-bold tabular-nums text-[#1F1916]">
                {formatBRL(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5E534A]">
              Frete calculado no checkout (grátis no Paranoá e Itapoã).
            </p>
            <p className="mt-1 text-[11px] font-medium text-[#8C5B19]">
              Sob encomenda (não é pronta entrega) · Mín.{" "}
              {MIN_ORDER_TOTAL_UNITS} un. no total ({MIN_QUANTITY_PER_FLAVOR}{" "}
              por sabor).
            </p>

            {meetsMinimumOrder ? (
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9E4735] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(158,71,53,0.28)] transition-all hover:bg-[#823626] active:scale-[0.98]"
              >
                <span>Ir para o Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <div className="mt-4 space-y-2.5">
                <p className="rounded-xl border border-[#C98A3A]/35 bg-[#C98A3A]/12 px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#7A4E14]">
                  Faltam <strong>{missingUnitsForMinimum}</strong>{" "}
                  {missingUnitsForMinimum === 1 ? "unidade" : "unidades"} para
                  completar o pedido mínimo de {MIN_ORDER_TOTAL_UNITS}{" "}
                  empanadas.
                </p>
                <Link
                  href="/#cardapio"
                  onClick={closeDrawer}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F1916] px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] transition-colors hover:bg-[#332A25]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Adicionar mais sabores</span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={clearCart}
              className="mt-2.5 w-full py-1.5 text-center text-xs font-medium text-[#8A7D72] transition-colors hover:text-[#9E4735] cursor-pointer"
            >
              Limpar carrinho
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
