import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface HeroSlide {
<<<<<<< HEAD
  id: string;
  desktopSrc: string;
  mobileSrc?: string;
=======
  id?: string;
  src: string;
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
  alt: string;
  title?: string;
}

<<<<<<< HEAD
// Descobre os arquivos sem importar as imagens: public é servido pela raiz.
const desktopHeroImageModules = import.meta.glob<string>(
  "/public/images/hero/desktop/*.{jpg,jpeg,png,webp,avif,svg,JPG,JPEG,PNG,WEBP,SVG}",
=======
export interface HeroSectionProps {
  title?: string;
  slides?: HeroSlide[];
  showBars?: boolean;
  showCircles?: boolean;
  isEditing?: boolean;
}

export const DEFAULT_HERO_TITLE =
  "ESCOLA KAINGANG SEGSÕ THÁN SÁ\nTERRA INDÍGENA SALTO DAS LONTRAS\nPALMAS – PARANÁ";

const heroImageModules = import.meta.glob<string>(
  "/public/images/hero/*.{jpg,jpeg,png,webp,avif,svg,JPG,JPEG,PNG,WEBP,SVG}",
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
  { query: "?url", import: "default" },
);

const mobileHeroImageModules = import.meta.glob<string>(
  "/public/images/hero/mobile/*.{jpg,jpeg,png,webp,avif,svg,JPG,JPEG,PNG,WEBP,SVG}",
  { query: "?url", import: "default" },
);

const mobileHeroImagesByName = new Map(
  Object.keys(mobileHeroImageModules).map((filePath) => {
    const fileName =
      filePath
        .split("/")
        .pop()
        ?.replace(/\.[^/.]+$/, "")
        .toLowerCase() || "";

    return [fileName, filePath.replace(/^\/public/, "")];
  }),
);

const DYNAMIC_SLIDES: HeroSlide[] = Object.keys(desktopHeroImageModules).map(
  (filePath, index) => {
    const desktopSrc = filePath.replace(/^\/public/, "");
    const fileName =
      filePath
        .split("/")
        .pop()
        ?.replace(/\.[^/.]+$/, "") || `hero-${index}`;

    return {
      id: `hero-${index}-${fileName}`,
      desktopSrc,
      mobileSrc: mobileHeroImagesByName.get(fileName.toLowerCase()),
      alt: `Memórias da Escola Indígena - ${fileName}`,
      title: fileName,
    };
  },
);

const FALLBACK_SLIDES: HeroSlide[] = [
  {
    id: "fallback-amostra",
    desktopSrc: "/images/amostra.jpeg",
    mobileSrc: "/images/amostra.jpeg",
    alt: "Memórias da Escola Indígena",
    title: "Memórias Vivas & Tradição",
  },
];

export const DEFAULT_HERO_SLIDES: HeroSlide[] =
  DYNAMIC_SLIDES.length > 0 ? DYNAMIC_SLIDES : FALLBACK_SLIDES;

export const HeroSection: React.FC<HeroSectionProps> = ({
  title = DEFAULT_HERO_TITLE,
  slides: customSlides,
  showBars = true,
  showCircles = true,
  isEditing = false,
}) => {
  const slides =
    customSlides && customSlides.length > 0
      ? customSlides
      : DEFAULT_HERO_SLIDES;

  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    if (currentSlideIndex >= slides.length) {
      setCurrentSlideIndex(0);
    }
  }, [slides.length, currentSlideIndex]);

  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => clearInterval(interval);
  }, [slides.length]);

  const safeIndex = currentSlideIndex % slides.length;
  const activeSlide = slides[safeIndex] || slides[0];
  const activeKey = activeSlide.id || `slide-${safeIndex}-${activeSlide.src}`;
  const titleLines = title.split("\n");

  return (
    <section
      id="inicio"
      className="relative w-full flex flex-col justify-between bg-black select-none overflow-hidden h-[calc(100svh-3.5rem)] md:h-[calc(100svh-4rem)] min-h-[460px] max-h-[1140px]"
      aria-label="Apresentação Principal"
    >
      <div className="relative w-full flex-1 min-h-0 overflow-hidden bg-neutral-950">
        <h1 className="hidden xl:block absolute top-3 right-3 left-[7.75rem] z-30 text-right text-[clamp(0.625rem,2.6vw,0.875rem)] leading-relaxed font-semibold tracking-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] pointer-events-none break-words sm:top-5 sm:right-6 sm:left-44 sm:text-base md:left-60 md:right-8 md:text-lg lg:left-72 lg:right-12">
          {titleLines.map((line, index) => (
            <React.Fragment key={`${index}-${line}`}>
              {index > 0 && <br />}
              {line}
            </React.Fragment>
          ))}
        </h1>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeKey}
            initial={isEditing ? false : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full"
          >
<<<<<<< HEAD
            <picture className="block h-full w-full">
              {activeSlide.mobileSrc && (
                <source
                  media="(max-width: 767px)"
                  srcSet={activeSlide.mobileSrc}
                />
              )}
              <img
                src={activeSlide.desktopSrc}
                alt={activeSlide.alt}
                className="w-full h-full object-cover object-center select-none"
                referrerPolicy="no-referrer"
                loading="eager"
              />
            </picture>
            {/* Vinheta sutil e gradiente de iluminação natural para profundidade */}
=======
            <img
              src={activeSlide.src}
              alt={activeSlide.alt}
              className="w-full h-full object-cover object-center select-none"
              referrerPolicy="no-referrer"
              loading="eager"
            />
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25 pointer-events-none" />
          </motion.div>
        </AnimatePresence>

        {showBars && (
          <motion.div
            initial={isEditing ? false : { opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-0 left-3 sm:left-5 md:left-8 lg:left-12 xl:left-16 z-20 pointer-events-none"
          >
            <div
              className="flex items-start gap-2 sm:gap-2.5 md:gap-3 lg:gap-4"
              aria-hidden="true"
            >
              <div className="w-7 sm:w-9 md:w-12 lg:w-14 xl:w-16 h-24 sm:h-32 md:h-40 lg:h-44 xl:h-48 bg-black shadow-2xl" />
              <div className="w-7 sm:w-9 md:w-12 lg:w-14 xl:w-16 h-24 sm:h-32 md:h-40 lg:h-44 xl:h-48 bg-black shadow-2xl" />
              <div className="w-7 sm:w-9 md:w-12 lg:w-14 xl:w-16 h-24 sm:h-32 md:h-40 lg:h-44 xl:h-48 bg-black shadow-2xl" />
            </div>
          </motion.div>
        )}

        {showCircles && (
          <motion.div
            initial={isEditing ? false : { opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="absolute top-1/2 -translate-y-1/2 right-0 translate-x-1/2 z-20 pointer-events-none"
          >
            <div
              className="flex flex-col items-center gap-3 sm:gap-3.5 md:gap-4.5 lg:gap-6"
              aria-hidden="true"
            >
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 rounded-full bg-[#E51E2B] shadow-2xl transition-transform hover:scale-105" />
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 rounded-full bg-[#E51E2B] shadow-2xl transition-transform hover:scale-105" />
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 rounded-full bg-[#E51E2B] shadow-2xl transition-transform hover:scale-105" />
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
};
