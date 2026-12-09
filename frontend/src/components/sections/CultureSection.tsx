import React from "react";
import { motion } from "framer-motion";
import { FRAME_TEXTS } from "../../data/content";
import { ContentMode } from "../../types";
import { School, Images, ArrowRight } from "lucide-react";

interface CultureSectionProps {
  mode?: ContentMode;
  title?: string;
  paragraph?: string;
  sideImage?: string;
  sideImageAlt?: string;
  backgroundColor?: string;
  showButtons?: boolean;
  primaryButtonLabel?: string;
  primaryButtonNavId?: string;
  secondaryButtonLabel?: string;
  secondaryButtonNavId?: string;
  isEditing?: boolean;
  onSelectNav?: (id: string) => void;
}

export const CultureSection: React.FC<CultureSectionProps> = ({
  mode = "figma_exact",
  title,
  paragraph,
  sideImage,
  sideImageAlt = "Celebração cultural tradicional indígena",
  backgroundColor = "#8B0000",
  showButtons = true,
  primaryButtonLabel = "Manual de Conduta",
  primaryButtonNavId = "manual",
  secondaryButtonLabel = "Fale Conosco",
  secondaryButtonNavId = "fale-conosco",
  isEditing = false,
  onSelectNav,
}) => {
  const content = FRAME_TEXTS.section2;
  const isCultural = mode === "cultural_full";

  const displayTitle =
    title ?? (isCultural ? content.culturalTitle : content.title);
  const displayParagraph =
    paragraph ?? (isCultural ? content.culturalParagraph : content.paragraph);
  const cultureImageSrc = sideImage || "/images/amostra.jpeg";

  const handleAction = (targetId: string) => {
    if (isEditing || !onSelectNav) return;
    onSelectNav(targetId);
  };

  return (
    <section
      id="memorias-escola"
      className="relative w-full overflow-hidden py-14 sm:py-20 md:py-28 lg:py-32 xl:py-36 2xl:py-40 scroll-mt-14 md:scroll-mt-16"
      style={{ backgroundColor: backgroundColor || "#8B0000" }}
      aria-label="Seção Memórias e Cultura"
    >
      <div className="relative z-10 max-w-[1440px] 2xl:max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 lg:px-16 2xl:px-20">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-12 xl:gap-16">
          <motion.div
            initial={
              isEditing ? false : { opacity: 0, x: -50, filter: "blur(8px)" }
            }
            whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl lg:max-w-[580px] xl:max-w-[640px] 2xl:max-w-[700px] bg-white shadow-[0_25px_60px_rgba(0,0,0,0.5)] p-6 sm:p-10 md:p-12 xl:p-14 border border-black/10 rounded-[3px]"
          >
            <motion.h2
              initial={isEditing ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{
                duration: 0.7,
                delay: 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="text-2xl sm:text-3xl md:text-3xl lg:text-4xl xl:text-4xl 2xl:text-5xl font-extrabold text-black tracking-tight leading-tight"
            >
              {displayTitle}
            </motion.h2>

            <motion.p
              initial={isEditing ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{
                duration: 0.7,
                delay: 0.2,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="mt-4 sm:mt-6 md:mt-8 text-neutral-800 text-sm sm:text-base lg:text-[15.5px] xl:text-[16px] 2xl:text-[17px] leading-relaxed font-normal whitespace-pre-line"
            >
              {displayParagraph}
            </motion.p>

            {showButtons && (onSelectNav || isEditing) && (
              <motion.div
                initial={isEditing ? false : { opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3"
              >
<<<<<<< HEAD
                <button
                  type="button"
                  onClick={() => onSelectNav("escola")}
                  className="group inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-[#8B0000] hover:bg-[#a30000] active:scale-95 text-white text-xs sm:text-sm 2xl:text-base font-bold tracking-wide shadow-md hover:shadow-lg transition-all cursor-pointer rounded-[3px]"
                >
                  <School className="w-4 h-4 text-white/90" />
                  <span>Conhecer a escola</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectNav("eventos-escola")}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 text-xs sm:text-sm 2xl:text-base font-semibold tracking-wide border border-neutral-300/80 transition-all cursor-pointer rounded-[3px]"
                >
                  <Images className="w-4 h-4 text-neutral-600" />
                  <span>Ver os eventos</span>
                </button>
=======
                {primaryButtonLabel && (
                  <button
                    type="button"
                    onClick={() => handleAction(primaryButtonNavId)}
                    className="group inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-[#8B0000] hover:bg-[#a30000] active:scale-95 text-white text-xs sm:text-sm 2xl:text-base font-bold tracking-wide shadow-md hover:shadow-lg transition-all cursor-pointer rounded-[3px]"
                  >
                    <ShieldAlert className="w-4 h-4 text-white/90" />
                    <span>{primaryButtonLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                )}

                {secondaryButtonLabel && (
                  <button
                    type="button"
                    onClick={() => handleAction(secondaryButtonNavId)}
                    className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 bg-neutral-100 hover:bg-neutral-200 active:scale-95 text-neutral-800 text-xs sm:text-sm 2xl:text-base font-semibold tracking-wide border border-neutral-300/80 transition-all cursor-pointer rounded-[3px]"
                  >
                    <Mail className="w-4 h-4 text-neutral-600" />
                    <span>{secondaryButtonLabel}</span>
                  </button>
                )}
>>>>>>> f6af9d7 (feat: enhance HeroSection and NatureSection components with optional props and improved functionality)
              </motion.div>
            )}
          </motion.div>

          <motion.div
            initial={
              isEditing
                ? false
                : { opacity: 0, x: 50, scale: 0.94, filter: "blur(8px)" }
            }
            whileInView={{ opacity: 1, x: 0, scale: 1, filter: "blur(0px)" }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xs sm:max-w-sm md:max-w-[360px] lg:max-w-[360px] xl:max-w-[420px] 2xl:max-w-[460px] shrink-0"
          >
            <div className="overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.55)] border-2 border-black bg-neutral-900 aspect-[3/4] rounded-[3px]">
              <img
                src={cultureImageSrc}
                alt={sideImageAlt}
                className="w-full h-full object-cover object-center select-none"
                referrerPolicy="no-referrer"
                loading="lazy"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
