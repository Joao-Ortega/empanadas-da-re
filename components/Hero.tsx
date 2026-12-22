import Image from "next/image";
import { ArrowRight, MapPin, Sparkles, Utensils } from "lucide-react";
import { HERO_IMAGES, MENU_ITEMS, buildWhatsAppUrl } from "@/data/empanadas";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function Hero() {
  const whatsappUrl = buildWhatsAppUrl();
  const availableItems = MENU_ITEMS.filter((item) => !item.comingSoon);
  const availableSalgadas = availableItems.filter(
    (item) => item.category === "salgada"
  ).length;
  const availableDoces = availableItems.filter(
    (item) => item.category === "doce"
  ).length;

  return (
    <section
      id="inicio"
      className="relative overflow-hidden bg-[#FAF6F0] pt-8 pb-16 sm:pt-12 sm:pb-24 lg:pt-16 lg:pb-28"
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#C98A3A]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-[#9E4735]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8DFD3] bg-white/85 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#9E4735] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#C98A3A]" />
            <span>Receita de Família · Sob Encomenda em Brasília</span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#1F1916] sm:text-5xl lg:text-[3.75rem]">
            A autêntica empanada argentina,{" "}
            <em className="font-medium italic text-[#9E4735]">
              feita à mão pela Rê.
            </em>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#5E534A] sm:text-lg">
            Massa leve, recheio generoso e aquele tempero de casa que atravessa
            gerações.{" "}
            <strong className="font-semibold text-[#1F1916]">
              Feitas sob encomenda (não trabalhamos com pronta entrega)
            </strong>{" "}
            e entregues congeladas, em dia e horário combinados com você para
            assar quentinha no seu forno.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href="#cardapio"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#9E4735] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(158,71,53,0.28)] transition-all hover:bg-[#823626] hover:shadow-[0_10px_28px_rgba(158,71,53,0.34)] active:scale-[0.98] sm:text-base"
            >
              <span>Ver Cardápio</span>
              <ArrowRight className="h-4 w-4" />
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1F8A4C] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#18713D] hover:shadow-md active:scale-[0.98] sm:text-base"
            >
              <WhatsAppIcon className="h-4 w-4" />
              <span>Pedir pelo WhatsApp</span>
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#E8DFD3] pt-7 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Utensils className="mt-0.5 h-4 w-4 shrink-0 text-[#9E4735]" />
              <div>
                <p className="text-sm font-semibold text-[#1F1916]">Sob encomenda</p>
                <p className="text-xs text-[#5E534A]">Feitas fresquinhas para você</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#C98A3A]" />
              <div>
                <p className="text-sm font-semibold text-[#1F1916]">
                  {availableItems.length} sabores
                </p>
                <p className="text-xs text-[#5E534A]">
                  {availableSalgadas}{" "}
                  {availableSalgadas === 1 ? "salgada" : "salgadas"} e{" "}
                  {availableDoces} {availableDoces === 1 ? "doce" : "doces"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#4E6748]" />
              <div>
                <p className="text-sm font-semibold text-[#1F1916]">DF e Entorno</p>
                <p className="text-xs text-[#5E534A]">Frete grátis no Paranoá</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none lg:pl-8">
          <div className="relative ml-auto w-full lg:w-[90%]">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-[#E8DFD3] bg-[#E8DFD3] shadow-[0_24px_60px_rgba(31,25,22,0.18)]">
              <Image
                src={HERO_IMAGES.primary.src}
                alt={HERO_IMAGES.primary.alt}
                fill
                preload={true}
                placeholder="blur"
                sizes="(max-width: 1024px) 92vw, 44vw"
                className="object-cover object-center"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#1F1916]/65 via-[#1F1916]/20 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-3">
                <div className="rounded-2xl border border-white/20 bg-[#1F1916]/75 px-4 py-2.5 text-white backdrop-blur-md">
                  <p className="font-display text-sm font-semibold leading-tight sm:text-base">
                    Massa leve &amp; recheio generoso
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#E8DFD3]">
                    Dourada e crocante direto do seu forno
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-8 -left-6 hidden w-40 overflow-hidden rounded-2xl bg-[#FAF6F0] shadow-[0_18px_40px_rgba(31,25,22,0.22)] ring-4 ring-[#FAF6F0] sm:block lg:-left-12 lg:w-44">
              <div className="relative aspect-[3/4] w-full">
                <Image
                  src={HERO_IMAGES.secondary.src}
                  alt={HERO_IMAGES.secondary.alt}
                  fill
                  placeholder="blur"
                  sizes="176px"
                  className="object-cover object-center"
                />
              </div>
            </div>

            <div
              className="absolute -top-4 -right-3 hidden rounded-full border border-[#E8DFD3] bg-white px-4 py-2 text-center shadow-lg sm:block"
              aria-hidden="true"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9E4735]">
                Tradição
              </p>
              <p className="font-display text-sm font-bold text-[#1F1916]">
                Paranoá · DF
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
