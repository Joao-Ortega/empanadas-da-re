import Image from "next/image";
import { Flame, Snowflake, UtensilsCrossed } from "lucide-react";
import { PREPARE_IMAGES, buildWhatsAppUrl } from "@/data/empanadas";
import { WhatsAppIcon } from "./WhatsAppIcon";

const PREP_STEPS = [
  {
    icon: Snowflake,
    number: "01",
    title: "Chegam congeladas e embaladas individualmente",
    desc: "Cada empanada vai protegida separadamente, garantindo higiene, frescor e praticidade para você guardar no freezer e descongelar só o que quiser.",
  },
  {
    icon: Flame,
    number: "02",
    title: "Direto para o forno ou air fryer",
    desc: "Asse conforme as orientações enviadas no seu pedido até a massa ficar douradinha e perfumada pela casa inteira.",
  },
  {
    icon: UtensilsCrossed,
    number: "03",
    title: "Sabor de recém-feita",
    desc: "Casquinha leve por fora e recheio suculento por dentro — perfeitas para um jantar prático, receber amigos ou curtir em família.",
  },
];

export function HowToPrepare() {
  return (
    <section
      id="preparo"
      className="relative overflow-hidden bg-[#1F1916] py-20 text-[#FAF6F0] sm:py-24"
    >
      <div
        className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-[#C98A3A]/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-[#9E4735]/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
        <div className="lg:col-span-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D99B4E]">
            Praticidade no Dia a Dia
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-[1.12] tracking-tight text-[#FAF6F0] sm:text-4xl lg:text-[2.75rem]">
            Do freezer ao seu forno,{" "}
            <em className="font-medium italic text-[#D99B4E]">
              quentinhas a qualquer hora.
            </em>
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-[#D8CEC2]">
            A mesma qualidade artesanal da cozinha da Rê, pensada para estar
            pronta no seu freezer quando bater aquela vontade ou chegar visita.
          </p>

          <ol className="mt-9 space-y-6">
            {PREP_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <li key={step.number} className="flex gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#D99B4E]/30 bg-[#2B221E] text-[#D99B4E]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#D99B4E]">
                      Passo {step.number}
                    </p>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-[#FAF6F0]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#CFC4B7]">
                      {step.desc}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-9">
            <a
              href={buildWhatsAppUrl(
                "Olá Rê! Quero garantir meu estoque de empanadas congeladas para deixar no freezer."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FAF6F0] px-6 py-3.5 text-sm font-semibold text-[#1F1916] shadow-md transition-all hover:bg-white active:scale-[0.98]"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#1F8A4C]" />
              <span>Quero garantir as minhas</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            <figure className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#2B221E] shadow-2xl">
              <div className="relative aspect-[3/4] w-full">
                <Image
                  src={PREPARE_IMAGES.frozen.src}
                  alt={PREPARE_IMAGES.frozen.alt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 1024px) 46vw, 24vw"
                  className="object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F1916]/90 to-transparent"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="absolute right-3 bottom-3 left-3 sm:right-4 sm:bottom-4 sm:left-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1916]/85 px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] backdrop-blur-xs">
                  <Snowflake className="h-3 w-3 text-[#9CC7E4]" />
                  Congeladas &amp; Embaladas
                </span>
              </figcaption>
            </figure>

            <figure className="relative mt-8 overflow-hidden rounded-3xl border border-white/10 bg-[#2B221E] shadow-2xl sm:mt-10">
              <div className="relative aspect-[3/4] w-full">
                <Image
                  src={PREPARE_IMAGES.baked.src}
                  alt={PREPARE_IMAGES.baked.alt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 1024px) 46vw, 24vw"
                  className="object-cover object-center"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F1916]/90 to-transparent"
                  aria-hidden="true"
                />
              </div>
              <figcaption className="absolute right-3 bottom-3 left-3 sm:right-4 sm:bottom-4 sm:left-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1F1916]/85 px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] backdrop-blur-xs">
                  <Flame className="h-3 w-3 text-[#D99B4E]" />
                  Douradas no seu Forno
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
