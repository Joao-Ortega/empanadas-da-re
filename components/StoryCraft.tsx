import Image from "next/image";
import { Award, Heart, MapPin } from "lucide-react";
import { CRAFT_STEPS } from "@/data/empanadas";

const PILLARS = [
  {
    icon: Heart,
    title: "Receita de Família",
    desc: "Uma herança repassada por gerações. Feitas à mão pela Rê com temperos frescos e muito carinho em cada fornada.",
    accent: "text-[#9E4735] bg-[#9E4735]/10",
  },
  {
    icon: Award,
    title: "Tradição Argentina",
    desc: "Autênticas empanadas argentinas, com massa no ponto perfeito e recheios bem temperados e suculentos.",
    accent: "text-[#C98A3A] bg-[#C98A3A]/15",
  },
  {
    icon: MapPin,
    title: "Entrega no DF e Entorno",
    desc: "Entregamos em toda Brasília e região. Nossas empanadas vão congeladas, garantindo praticidade sempre que bater a vontade.",
    accent: "text-[#4E6748] bg-[#4E6748]/12",
  },
];

export function StoryCraft() {
  return (
    <section
      id="historia"
      className="border-y border-[#E8DFD3] bg-[#F3ECE1] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E4735]">
            Nossa História &amp; Processo
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#1F1916] sm:text-4xl lg:text-[2.75rem]">
            Cuidado artesanal em cada dobra da massa
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#5E534A]">
            Cada empanada nasce na cozinha da Rê, sem atalhos: da abertura da
            massa ao fechamento manual, tudo é feito em pequenos lotes para
            manter o sabor caseiro de verdade.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-3">
          {CRAFT_STEPS.map((step) => (
            <article
              key={step.number}
              className="group overflow-hidden rounded-3xl border border-[#E8DFD3] bg-white shadow-[0_6px_28px_rgba(31,25,22,0.05)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(31,25,22,0.1)]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E8DFD3]">
                <Image
                  src={step.image}
                  alt={step.alt}
                  fill
                  placeholder="blur"
                  sizes="(max-width: 768px) 92vw, 31vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-4 left-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1F1916]/85 font-display text-sm font-bold text-[#FAF6F0] backdrop-blur-sm">
                  {step.number}
                </span>
              </div>
              <div className="p-6">
                <h3 className="font-display text-xl font-bold text-[#1F1916]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5E534A]">
                  {step.desc}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col rounded-2xl border border-[#E8DFD3] bg-[#FAF6F0]/80 p-6"
              >
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${pillar.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#1F1916]">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5E534A]">
                  {pillar.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
