"use client";

import Link from "next/link";
import { ArrowRight, Check, MapPin, Truck } from "lucide-react";
import { DELIVERY_REGIONS, buildWhatsAppUrl, formatBRL } from "@/data/empanadas";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function DeliverySection() {
  const {
    selectedRegionId,
    setSelectedRegionId,
    itemCount,
    subtotal,
    meetsMinimumOrder,
    missingUnitsForMinimum,
  } = useCart();

  const selectedRegion =
    DELIVERY_REGIONS.find((region) => region.id === selectedRegionId) ??
    DELIVERY_REGIONS[0];

  const orderMessage = selectedRegion.isCustom
    ? "Olá Rê! Vim pelo site e gostaria de pedir empanadas congeladas. Poderia confirmar a entrega para a minha região?"
    : `Olá Rê! Vim pelo site e gostaria de pedir empanadas congeladas com entrega em ${selectedRegion.name}.`;

  const whatsappUrl = buildWhatsAppUrl(orderMessage);

  return (
    <section id="entrega" className="bg-[#FAF6F0] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#4E6748]/25 bg-[#4E6748]/10 px-4 py-1.5 text-xs font-semibold text-[#3F563A]">
            <Truck className="h-3.5 w-3.5" />
            <span>Nossa cozinha fica no Paranoá — frete grátis para Paranoá e Itapoã</span>
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#1F1916] sm:text-4xl lg:text-[2.75rem]">
            Calcule sua Entrega no DF
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#5E534A]">
            Produção sob encomenda — após o pedido, combinamos o melhor dia e
            horário de entrega pelo WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
          <div
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7"
            role="radiogroup"
            aria-label="Selecione sua região para estimativa de entrega"
          >
            {DELIVERY_REGIONS.map((region) => {
              const isSelected = region.id === selectedRegion.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedRegionId(region.id)}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#9E4735] bg-white shadow-[0_8px_24px_rgba(158,71,53,0.12)] ring-1 ring-[#9E4735]"
                      : "border-[#E8DFD3] bg-white/80 hover:border-[#C98A3A]/60 hover:bg-white"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isSelected
                          ? "border-[#9E4735] bg-[#9E4735] text-white"
                          : "border-[#D8CEC2] bg-[#FAF6F0]"
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span className="truncate text-sm font-semibold text-[#1F1916]">
                      {region.name}
                    </span>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${
                      region.isFree
                        ? "bg-[#4E6748]/14 text-[#3F563A]"
                        : region.isCustom
                          ? "bg-[#F3ECE1] text-[#5E534A]"
                          : "bg-[#9E4735]/10 text-[#9E4735]"
                    }`}
                  >
                    {region.isCustom ? "Consultar" : region.price}
                  </span>
                </button>
              );
            })}
          </div>

          <aside className="rounded-3xl border border-[#E8DFD3] bg-white p-7 shadow-[0_14px_40px_rgba(31,25,22,0.08)] sm:p-8 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#9E4735]">
              <MapPin className="h-4 w-4" />
              <span>Estimativa para sua região</span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-bold text-[#1F1916]">
              {selectedRegion.name}
            </h3>

            <div className="mt-4 rounded-2xl bg-[#FAF6F0] p-5 border border-[#E8DFD3]">
              <p className="text-xs font-medium uppercase tracking-wider text-[#5E534A]">
                Taxa estimada de entrega
              </p>
              <p
                className={`mt-1 font-display text-3xl font-bold tabular-nums ${
                  selectedRegion.isFree ? "text-[#3F563A]" : "text-[#9E4735]"
                }`}
              >
                {selectedRegion.price}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#5E534A]">
                {selectedRegion.isFree
                  ? "Que boa notícia! Por estarmos pertinho da sua região, a entrega sai sem custo."
                  : selectedRegion.isCustom
                    ? "Envie seu bairro ou CEP pelo WhatsApp que verificamos rapidinho a disponibilidade e o valor."
                    : "Valor de referência sujeito a confirmação conforme o endereço exato no momento do pedido."}
              </p>
            </div>

            {itemCount > 0 &&
              (meetsMinimumOrder ? (
                <Link
                  href="/checkout"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#9E4735] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(158,71,53,0.26)] transition-all hover:bg-[#823626] active:scale-[0.98]"
                >
                  <span>Finalizar carrinho ({formatBRL(subtotal)})</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/#cardapio"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C98A3A]/50 bg-[#C98A3A]/12 px-6 py-3.5 text-center text-xs font-semibold text-[#7A4E14] transition-colors hover:bg-[#C98A3A]/20 sm:text-sm"
                >
                  <span>
                    Faltam {missingUnitsForMinimum} un. para o mínimo — ver
                    cardápio
                  </span>
                </Link>
              ))}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${
                itemCount > 0 ? "mt-3" : "mt-6"
              } inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-6 py-4 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(31,138,76,0.28)] transition-all hover:bg-[#18713D] hover:shadow-[0_10px_26px_rgba(31,138,76,0.34)] active:scale-[0.98] sm:text-base`}
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>Encomendar pelo WhatsApp</span>
            </a>

            <p className="mt-3 text-center text-xs text-[#5E534A]">
              Atendimento direto com a Rê · Entregamos congeladas
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
