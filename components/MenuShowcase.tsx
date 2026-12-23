"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Leaf,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  MENU_ITEMS,
  MIN_ORDER_TOTAL_UNITS,
  MIN_QUANTITY_PER_FLAVOR,
  buildWhatsAppUrl,
  formatBRL,
  type EmpanadaItem,
} from "@/data/empanadas";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

type FilterOption = "todos" | "salgada" | "doce";

const AVAILABLE_COUNT = MENU_ITEMS.filter((item) => !item.comingSoon).length;

const FILTER_TABS: { id: FilterOption; label: string; meta: string }[] = [
  { id: "todos", label: "Todos os sabores", meta: `${AVAILABLE_COUNT} ativos` },
  { id: "salgada", label: "Salgadas", meta: "R$ 15" },
  { id: "doce", label: "Doces", meta: "R$ 7" },
];

function MenuCard({ item }: { item: EmpanadaItem }) {
  const { getItemQuantity, addItem, updateQuantity } = useCart();
  const quantity = getItemQuantity(item.id);

  if (item.comingSoon) {
    return (
      <article className="flex h-full flex-col justify-between rounded-2xl border border-dashed border-[#D8CEC2] bg-[#FAF6F0]/75 p-6 opacity-65">
        <div>
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8DFD3] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#5E534A]">
              <Clock className="h-3 w-3" />
              Em breve
            </span>

            <span className="shrink-0 font-display text-lg font-bold tabular-nums text-[#8A7D72]">
              {item.priceFormatted}
              <span className="font-sans text-xs font-medium text-[#9E9184]">
                /un.
              </span>
            </span>
          </div>

          <h4 className="mt-3 font-display text-xl font-bold text-[#5E534A]">
            {item.name}
          </h4>
          <p className="mt-1.5 text-sm leading-relaxed text-[#7A6F66]">
            {item.desc}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#E8DFD3]/70 pt-4">
          <span className="text-xs font-medium text-[#8A7D72]">
            Disponível em breve
          </span>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-2xl border bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(31,25,22,0.08)] ${
        quantity > 0
          ? "border-[#9E4735]/60 ring-1 ring-[#9E4735]/20 shadow-[0_8px_24px_rgba(158,71,53,0.08)]"
          : "border-[#E8DFD3] shadow-[0_2px_12px_rgba(31,25,22,0.03)] hover:border-[#C98A3A]/60"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
                item.isVegetarian
                  ? "bg-[#4E6748]/12 text-[#3F563A]"
                  : item.category === "doce"
                    ? "bg-[#C98A3A]/16 text-[#8C5B19]"
                    : "bg-[#9E4735]/10 text-[#9E4735]"
              }`}
            >
              {item.isVegetarian && <Leaf className="h-3 w-3" />}
              {item.badge}
            </span>
          </div>

          <span className="shrink-0 font-display text-lg font-bold tabular-nums text-[#1F1916]">
            {item.priceFormatted}
            <span className="font-sans text-xs font-medium text-[#5E534A]">
              /un.
            </span>
          </span>
        </div>

        <h4 className="mt-3 font-display text-xl font-bold text-[#1F1916] transition-colors group-hover:text-[#9E4735]">
          {item.name}
        </h4>
        <p className="mt-1.5 text-sm leading-relaxed text-[#5E534A]">
          {item.desc}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#F3ECE1] pt-4">
        {quantity > 0 ? (
          <span className="text-xs font-semibold tabular-nums text-[#5E534A]">
            Subtotal:{" "}
            <strong className="text-[#1F1916]">
              {formatBRL(quantity * item.price)}
            </strong>
          </span>
        ) : (
          <span className="text-xs font-medium text-[#8A7D72]">
            Congelada · mín. {MIN_QUANTITY_PER_FLAVOR} un.
          </span>
        )}

        {quantity === 0 ? (
          <button
            type="button"
            onClick={() => addItem(item.id, MIN_QUANTITY_PER_FLAVOR)}
            aria-label={`Adicionar ${MIN_QUANTITY_PER_FLAVOR} unidades de ${item.name} ao carrinho`}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#9E4735] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#823626] active:scale-[0.97] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Adicionar ({MIN_QUANTITY_PER_FLAVOR} un.)</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-1 rounded-full border border-[#9E4735]/30 bg-[#FAF6F0] p-1">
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
                  : `Remover uma unidade de ${item.name}`
              }
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1F1916] shadow-xs transition-colors hover:bg-[#F3ECE1] cursor-pointer"
            >
              {quantity <= MIN_QUANTITY_PER_FLAVOR ? (
                <Trash2 className="h-3.5 w-3.5 text-[#9E4735]" />
              ) : (
                <Minus className="h-3.5 w-3.5" />
              )}
            </button>
            <span
              className="min-w-7 text-center text-sm font-bold tabular-nums text-[#9E4735]"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => addItem(item.id, 1)}
              aria-label={`Adicionar mais uma unidade de ${item.name}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#9E4735] text-white shadow-xs transition-colors hover:bg-[#823626] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function MenuShowcase() {
  const [filter, setFilter] = useState<FilterOption>("todos");
  const {
    itemCount,
    subtotal,
    meetsMinimumOrder,
    missingUnitsForMinimum,
    openDrawer,
  } = useCart();

  const salgadas = MENU_ITEMS.filter((item) => item.category === "salgada").sort(
    (a, b) => Number(Boolean(a.comingSoon)) - Number(Boolean(b.comingSoon))
  );
  const doces = MENU_ITEMS.filter((item) => item.category === "doce").sort(
    (a, b) => Number(Boolean(a.comingSoon)) - Number(Boolean(b.comingSoon))
  );

  const showSalgadas = filter === "todos" || filter === "salgada";
  const showDoces = filter === "todos" || filter === "doce";

  return (
    <section id="cardapio" className="bg-[#FAF6F0] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E4735]">
            Sabores da Casa
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#1F1916] sm:text-4xl lg:text-[2.75rem]">
            Nosso Cardápio
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#5E534A]">
            Adicione seus sabores favoritos ao carrinho para montar seu pedido.
            Todas são entregues congeladas e embaladas individualmente.
          </p>
          <div className="mx-auto mt-6 flex max-w-2xl items-start gap-3.5 rounded-2xl border border-[#C98A3A]/35 bg-[#F3ECE1]/85 px-5 py-4 text-left shadow-[0_4px_16px_rgba(31,25,22,0.03)] sm:px-6">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C98A3A]/18 text-[#9E6B21]">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-base font-bold text-[#1F1916]">
                Primeira vez por aqui? Trabalhamos sob encomenda!
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#5E534A]">
                Não trabalhamos com pronta entrega — cada empanada é feita à mão
                especialmente para o seu pedido, e{" "}
                <strong className="font-semibold text-[#1F1916]">
                  combinamos o dia e horário da entrega após a confirmação
                </strong>
                . O pedido mínimo é de{" "}
                <strong className="font-semibold text-[#1F1916]">
                  {MIN_ORDER_TOTAL_UNITS} unidades no total
                </strong>{" "}
                (com mínimo de{" "}
                <strong className="font-semibold text-[#1F1916]">
                  {MIN_QUANTITY_PER_FLAVOR} por sabor
                </strong>
                ), e todas vão{" "}
                <strong className="font-semibold text-[#1F1916]">
                  congeladas e embaladas individualmente
                </strong>{" "}
                para você assar só o que quiser na hora!
              </p>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          role="group"
          aria-label="Filtrar cardápio por categoria"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.id)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-[#1F1916] text-[#FAF6F0] shadow-md"
                    : "border border-[#E8DFD3] bg-white text-[#5E534A] hover:border-[#C98A3A]/60 hover:text-[#1F1916]"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    active
                      ? "bg-white/15 text-[#FAF6F0]"
                      : "bg-[#F3ECE1] text-[#9E4735]"
                  }`}
                >
                  {tab.meta}
                </span>
              </button>
            );
          })}
        </div>

        {itemCount > 0 && (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#9E4735]/30 bg-white px-5 py-4 shadow-[0_8px_24px_rgba(158,71,53,0.08)] sm:flex-row sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#9E4735]/10 text-[#9E4735]">
                <ShoppingBag className="h-5 w-5" />
              </div>
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold text-[#1F1916]">
                  {itemCount} {itemCount === 1 ? "empanada" : "empanadas"} no
                  carrinho
                </p>
                <p className="text-xs text-[#5E534A] tabular-nums">
                  Subtotal:{" "}
                  <strong className="font-semibold text-[#9E4735]">
                    {formatBRL(subtotal)}
                  </strong>{" "}
                  (sem frete)
                </p>
                {!meetsMinimumOrder && (
                  <p className="mt-1 text-xs font-semibold text-[#8C5B19]">
                    Faltam {missingUnitsForMinimum}{" "}
                    {missingUnitsForMinimum === 1 ? "unidade" : "unidades"} para
                    completar o pedido mínimo de {MIN_ORDER_TOTAL_UNITS}{" "}
                    empanadas — adicione mais deste sabor ou escolha outro!
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8DFD3] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#1F1916] transition-colors hover:bg-[#F3ECE1] cursor-pointer sm:text-sm"
              >
                <span>Ver carrinho</span>
              </button>
              {meetsMinimumOrder ? (
                <Link
                  href="/checkout"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#9E4735] px-5 py-2 text-xs font-semibold text-white shadow-xs transition-all hover:bg-[#823626] sm:text-sm"
                >
                  <span>Ir para o checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full bg-[#E8DFD3] px-5 py-2 text-xs font-semibold text-[#7A6F66] sm:text-sm"
                >
                  <span>Faltam {missingUnitsForMinimum} un.</span>
                </span>
              )}
            </div>
          </div>
        )}

        <div className="mt-12 space-y-14">
          {showSalgadas && (
            <div>
              <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[#E8DFD3] pb-4 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1F1916] sm:text-3xl">
                    Empanadas Salgadas
                  </h3>
                  <p className="mt-1 text-sm text-[#5E534A]">
                    Clássicas, cremosas e opções vegetarianas para todos os gostos.
                  </p>
                </div>
                <p className="inline-flex items-baseline gap-1 font-display text-xl font-bold tabular-nums text-[#9E4735]">
                  <span>R$ 15,00</span>
                  <span className="font-sans text-xs font-medium text-[#5E534A]">
                    a unidade
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {salgadas.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}

          {showDoces && (
            <div>
              <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[#E8DFD3] pb-4 sm:flex-row sm:items-end">
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#1F1916] sm:text-3xl">
                    Empanadas Doces
                  </h3>
                  <p className="mt-1 text-sm text-[#5E534A]">
                    O encerramento perfeito para o café da tarde ou sobremesa.
                  </p>
                </div>
                <p className="inline-flex items-baseline gap-1 font-display text-xl font-bold tabular-nums text-[#9E4735]">
                  <span>R$ 7,00</span>
                  <span className="font-sans text-xs font-medium text-[#5E534A]">
                    a unidade
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {doces.map((item) => (
                  <MenuCard key={item.id} item={item} />
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#E8DFD3] bg-[#F3ECE1] p-7 text-center sm:flex-row sm:p-9 sm:text-left">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#9E4735]">
              <Sparkles className="h-3.5 w-3.5 text-[#C98A3A]" />
              <span>Atendimento personalizado</span>
            </div>
            <h4 className="mt-2 font-display text-xl font-bold text-[#1F1916] sm:text-2xl">
              Monte seu combo do jeito que preferir
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5E534A]">
              Monte seu carrinho acima e pague via Pix direto pelo site (sem
              taxas) ou envie a comanda completa pelo WhatsApp em segundos.
            </p>
          </div>

          {itemCount > 0 ? (
            meetsMinimumOrder ? (
              <Link
                href="/checkout"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#9E4735] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#823626] hover:shadow-md active:scale-[0.98]"
              >
                <span>Finalizar pedido ({itemCount})</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1F1916] px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] shadow-sm transition-all hover:bg-[#332A25] cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Ver carrinho (faltam {missingUnitsForMinimum} un.)</span>
              </button>
            )
          ) : (
            <a
              href={buildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1F8A4C] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#18713D] hover:shadow-md active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Montar pedido no WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
