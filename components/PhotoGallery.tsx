"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { GALLERY_PHOTOS } from "@/data/empanadas";

export function PhotoGallery() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const closeLightbox = useCallback(() => setActiveIndex(null), []);

  const showPrev = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return current === 0 ? GALLERY_PHOTOS.length - 1 : current - 1;
    });
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      if (current === null) return null;
      return current === GALLERY_PHOTOS.length - 1 ? 0 : current + 1;
    });
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") showPrev();
      if (event.key === "ArrowRight") showNext();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = activeIndex !== null ? GALLERY_PHOTOS[activeIndex] : null;

  return (
    <section
      id="galeria"
      className="border-y border-[#E8DFD3] bg-[#F3ECE1] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9E4735]">
              Galeria da Vitrine
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#1F1916] sm:text-4xl lg:text-[2.75rem]">
              Da Cozinha da Rê para a Sua Mesa
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5E534A]">
              Fotos reais da nossa produção artesanal — da bancada enfarinhada
              até a empanada dourada saindo do forno. Clique para ampliar.
            </p>
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5E534A]">
            {GALLERY_PHOTOS.length} registros reais
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-6 lg:gap-5">
          {GALLERY_PHOTOS.map((photo, index) => {
            const isWideRow = index === 1 || index === 6;
            const isBottomPair = index === 7 || index === 8;

            const spanClass = isWideRow
              ? "sm:col-span-2 md:col-span-4"
              : isBottomPair
                ? "sm:col-span-1 md:col-span-3"
                : "sm:col-span-1 md:col-span-2";

            const aspectClass = isWideRow
              ? "aspect-[4/3] md:aspect-auto md:h-full md:min-h-[300px]"
              : isBottomPair
                ? "aspect-[4/3]"
                : "aspect-[3/4]";

            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Ampliar foto: ${photo.caption}`}
                className={`group relative overflow-hidden rounded-2xl border border-[#E8DFD3] bg-[#E8DFD3] text-left shadow-xs transition-all duration-300 hover:shadow-[0_14px_36px_rgba(31,25,22,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9E4735] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3ECE1] cursor-pointer ${spanClass} ${aspectClass}`}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  placeholder="blur"
                  sizes={
                    isWideRow
                      ? "(max-width: 768px) 92vw, 62vw"
                      : isBottomPair
                        ? "(max-width: 640px) 92vw, 46vw"
                        : "(max-width: 640px) 92vw, (max-width: 768px) 46vw, 31vw"
                  }
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />

                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1F1916]/80 via-[#1F1916]/15 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-95"
                  aria-hidden="true"
                />

                <span className="absolute top-3.5 left-3.5 rounded-full bg-[#FAF6F0]/90 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-[#1F1916] backdrop-blur-xs">
                  {photo.tag}
                </span>

                <span className="absolute top-3.5 right-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1F1916]/70 text-white opacity-0 backdrop-blur-xs transition-all duration-300 group-hover:opacity-100">
                  <ZoomIn className="h-4 w-4" />
                </span>

                <p className="absolute right-4 bottom-4 left-4 text-sm font-medium leading-snug text-white">
                  {photo.caption}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1916]/92 p-4 backdrop-blur-sm sm:p-8"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative flex w-full max-w-4xl flex-col items-center"
          >
            <div className="mb-3 flex w-full items-center justify-between text-[#FAF6F0]">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D99B4E]">
                {activePhoto.tag} · {activeIndex + 1} / {GALLERY_PHOTOS.length}
              </span>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Fechar visualização"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex max-h-[74vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#14100E]">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                sizes="90vw"
                className="h-auto max-h-[74vh] w-auto max-w-full object-contain"
              />

              <button
                type="button"
                onClick={showPrev}
                aria-label="Foto anterior"
                className="absolute top-1/2 left-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1F1916]/75 text-white backdrop-blur-xs transition-colors hover:bg-[#1F1916] cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <button
                type="button"
                onClick={showNext}
                aria-label="Próxima foto"
                className="absolute top-1/2 right-3 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#1F1916]/75 text-white backdrop-blur-xs transition-colors hover:bg-[#1F1916] cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <p className="mt-4 max-w-2xl text-center text-sm text-[#E8DFD3] sm:text-base">
              {activePhoto.caption}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
