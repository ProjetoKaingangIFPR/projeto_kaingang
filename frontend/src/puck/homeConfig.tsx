import React from "react";
import type { Config, Data } from "@puckeditor/core";
import { motion } from "framer-motion";
import {
  HeroSection,
  type HeroSlide,
} from "../components/sections/HeroSection";
import { NatureSection } from "../components/sections/NatureSection";
import { CultureSection } from "../components/sections/CultureSection";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { ImageUploadField } from "./ImageUploadField";

export interface NatureBlockProps {
  title: string;
  paragraph: string;
  backgroundImage: string;
  sideImage: string;
  sideImageAlt: string;
  showButtons: boolean;
  primaryButtonLabel: string;
  primaryButtonNavId: string;
  secondaryButtonLabel: string;
  secondaryButtonNavId: string;
}

export interface CultureBlockProps {
  title: string;
  paragraph: string;
  sideImage: string;
  sideImageAlt: string;
  backgroundColor: string;
  showButtons: boolean;
  primaryButtonLabel: string;
  primaryButtonNavId: string;
  secondaryButtonLabel: string;
  secondaryButtonNavId: string;
}

export interface CustomContentSectionProps {
  anchorId?: string;
  title: string;
  paragraph: string;
  image: string;
  imageAlt: string;
  imagePosition: "left" | "right" | "none";
  theme: "light" | "red" | "dark";
}

export type HomeComponents = {
  NatureSection: NatureBlockProps;
  CultureSection: CultureBlockProps;
  CustomContentSection: CustomContentSectionProps;
};

export type HomeRootProps = {
  title?: string;
  heroTitle: string;
  heroSlides: HeroSlide[];
  showHeroBars: boolean;
  showHeroCircles: boolean;
};

export type HomeData = Data<HomeComponents, HomeRootProps>;

export interface HomeMetadata {
  activeSection?: string;
  onSelectNav?: (id: string) => void;
}

const NAV_TARGET_OPTIONS = [
  { label: "Visitas Virtuais 360° (/visitas-virtuais)", value: "visitas" },
  { label: "Memórias da Escola (#memorias-escola)", value: "memorias-escola" },
  { label: "Tradição Oral / Rodapé (#historias)", value: "historias" },
  { label: "Manual de Conduta / Rodapé (#manual)", value: "manual" },
  { label: "Contato / Rodapé (#contato)", value: "contato" },
  { label: "Sobre o Site (/sobre)", value: "sobre" },
];

export const homeConfig: Config<HomeComponents, HomeRootProps> = {
  root: {
    fields: {
      title: {
        type: "text",
        label: "Título da aba do navegador",
      },
      heroTitle: {
        type: "textarea",
        label: "Texto principal sobre o Hero (use Enter para quebrar linha)",
      },
      heroSlides: {
        type: "array",
        label: "Slides do Hero",
        getItemSummary: (item, i) => item.alt || `Slide ${(i ?? 0) + 1}`,
        defaultItemProps: {
          src: "/images/amostra.jpeg",
          alt: "Memórias da Escola Indígena",
        },
        arrayFields: {
          src: {
            type: "custom",
            label: "Imagem do slide",
            render: (props) => <ImageUploadField {...props} />,
          },
          alt: {
            type: "text",
            label: "Descrição da imagem (alt)",
          },
        },
      },
      showHeroBars: {
        type: "radio",
        label: "Exibir 3 barras pretas",
        options: [
          { label: "Sim", value: true },
          { label: "Não", value: false },
        ],
      },
      showHeroCircles: {
        type: "radio",
        label: "Exibir 3 círculos vermelhos",
        options: [
          { label: "Sim", value: true },
          { label: "Não", value: false },
        ],
      },
    },
    defaultProps: {
      title: "Memórias Vivas - Escola Indígena & Natureza",
      heroTitle:
        "ESCOLA KAINGANG SEGSÕ THÁN SÁ\nTERRA INDÍGENA SALTO DAS LONTRAS\nPALMAS – PARANÁ",
      heroSlides: [],
      showHeroBars: true,
      showHeroCircles: true,
    },
    render: ({
      children,
      heroTitle,
      heroSlides,
      showHeroBars,
      showHeroCircles,
      puck,
    }) => {
      const meta = (puck.metadata || {}) as HomeMetadata;
      const handleNav = meta.onSelectNav || (() => {});

      return (
        <div className="min-h-screen bg-black text-neutral-900 flex flex-col font-sans selection:bg-[#8B0000] selection:text-white">
          <main className="flex-1">
            <HeroSection
              title={heroTitle}
              slides={heroSlides}
              showBars={showHeroBars}
              showCircles={showHeroCircles}
              isEditing={puck.isEditing}
            />

            <Navbar
              activeSection={meta.activeSection || "inicio"}
              onSelectNav={puck.isEditing ? () => {} : handleNav}
            />

            {children}
          </main>

          <Footer onSelectNav={puck.isEditing ? () => {} : handleNav} />
        </div>
      );
    },
  },
  components: {
    NatureSection: {
      label: "Seção Floresta (Natureza)",
      defaultProps: {
        title: "teste enim",
        paragraph:
          "Lorem ipsum dolor sit amet asda consectetur. Id dictumst nisi lacus urna pellentesque elit suspendisse. Sed egestas sollicitudin praesent a in.",
        backgroundImage: "/images/floresta-bg.png",
        sideImage: "/images/mulher-planta.jpeg",
        sideImageAlt: "Mulher indígena cuidando e contemplando árvore nativa",
        showButtons: true,
        primaryButtonLabel: "Explorar Visitas 360°",
        primaryButtonNavId: "visitas",
        secondaryButtonLabel: "Tradição Oral",
        secondaryButtonNavId: "historias",
      },
      fields: {
        title: { type: "text", label: "Título" },
        paragraph: { type: "textarea", label: "Texto" },
        backgroundImage: {
          type: "custom",
          label: "Imagem de fundo (Floresta)",
          render: (props) => <ImageUploadField {...props} />,
        },
        sideImage: {
          type: "custom",
          label: "Foto lateral",
          render: (props) => <ImageUploadField {...props} />,
        },
        sideImageAlt: { type: "text", label: "Descrição da foto (alt)" },
        showButtons: {
          type: "radio",
          label: "Exibir botões",
          options: [
            { label: "Sim", value: true },
            { label: "Não", value: false },
          ],
        },
        primaryButtonLabel: { type: "text", label: "Texto botão principal" },
        primaryButtonNavId: {
          type: "select",
          label: "Destino botão principal",
          options: NAV_TARGET_OPTIONS,
        },
        secondaryButtonLabel: { type: "text", label: "Texto botão secundário" },
        secondaryButtonNavId: {
          type: "select",
          label: "Destino botão secundário",
          options: NAV_TARGET_OPTIONS,
        },
      },
      render: ({ puck, ...props }) => {
        const meta = (puck.metadata || {}) as HomeMetadata;
        return (
          <NatureSection
            {...props}
            isEditing={puck.isEditing}
            onSelectNav={meta.onSelectNav}
          />
        );
      },
    },

    CultureSection: {
      label: "Seção Cultura e Memórias",
      defaultProps: {
        title: "teste enim",
        paragraph:
          "Lorem ipsum dolor sit amet asda consectetur. Id dictumst nisi lacus urna pellentesque elit suspendisse. Sed egestas sollicitudin praesent a in.",
        sideImage: "/images/amostra.jpeg",
        sideImageAlt: "Celebração cultural tradicional indígena",
        backgroundColor: "#8B0000",
        showButtons: true,
        primaryButtonLabel: "Manual de Conduta",
        primaryButtonNavId: "manual",
        secondaryButtonLabel: "Fale Conosco",
        secondaryButtonNavId: "fale-conosco",
      },
      fields: {
        title: { type: "text", label: "Título" },
        paragraph: { type: "textarea", label: "Texto" },
        sideImage: {
          type: "custom",
          label: "Foto lateral",
          render: (props) => <ImageUploadField {...props} />,
        },
        sideImageAlt: { type: "text", label: "Descrição da foto (alt)" },
        backgroundColor: { type: "text", label: "Cor de fundo (hex)" },
        showButtons: {
          type: "radio",
          label: "Exibir botões",
          options: [
            { label: "Sim", value: true },
            { label: "Não", value: false },
          ],
        },
        primaryButtonLabel: { type: "text", label: "Texto botão principal" },
        primaryButtonNavId: {
          type: "select",
          label: "Destino botão principal",
          options: NAV_TARGET_OPTIONS,
        },
        secondaryButtonLabel: { type: "text", label: "Texto botão secundário" },
        secondaryButtonNavId: {
          type: "select",
          label: "Destino botão secundário",
          options: NAV_TARGET_OPTIONS,
        },
      },
      render: ({ puck, ...props }) => {
        const meta = (puck.metadata || {}) as HomeMetadata;
        return (
          <CultureSection
            {...props}
            isEditing={puck.isEditing}
            onSelectNav={meta.onSelectNav}
          />
        );
      },
    },

    CustomContentSection: {
      label: "Nova Seção (Texto + Foto)",
      defaultProps: {
        anchorId: "nova-secao",
        title: "Título da Seção",
        paragraph:
          "Escreva aqui o conteúdo desta nova seção da página inicial.",
        image: "/images/amostra.jpeg",
        imageAlt: "Imagem ilustrativa da comunidade",
        imagePosition: "right",
        theme: "light",
      },
      fields: {
        anchorId: { type: "text", label: "ID da âncora (opcional)" },
        title: { type: "text", label: "Título" },
        paragraph: { type: "textarea", label: "Texto" },
        image: {
          type: "custom",
          label: "Foto",
          render: (props) => <ImageUploadField {...props} />,
        },
        imageAlt: { type: "text", label: "Descrição da foto (alt)" },
        imagePosition: {
          type: "radio",
          label: "Posição da foto",
          options: [
            { label: "Direita", value: "right" },
            { label: "Esquerda", value: "left" },
            { label: "Sem foto", value: "none" },
          ],
        },
        theme: {
          type: "select",
          label: "Tema da seção",
          options: [
            { label: "Fundo Claro (Branco)", value: "light" },
            { label: "Fundo Vermelho (#8B0000)", value: "red" },
            { label: "Fundo Escuro (#101812)", value: "dark" },
          ],
        },
      },
      render: ({
        anchorId,
        title,
        paragraph,
        image,
        imageAlt,
        imagePosition,
        theme,
        puck,
      }) => {
        const bgClass =
          theme === "red"
            ? "bg-[#8B0000] text-white"
            : theme === "dark"
              ? "bg-[#101812] text-white"
              : "bg-neutral-100 text-neutral-900";

        return (
          <section
            id={anchorId || undefined}
            className={`w-full py-16 sm:py-24 px-4 sm:px-8 lg:px-16 scroll-mt-16 ${bgClass}`}
          >
            <motion.div
              initial={puck.isEditing ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.7 }}
              className={`max-w-[1380px] mx-auto flex flex-col ${
                imagePosition === "left" ? "lg:flex-row-reverse" : "lg:flex-row"
              } items-center gap-8 lg:gap-12`}
            >
              <div className="flex-1 bg-white text-neutral-900 p-8 sm:p-12 shadow-xl border border-black/10 rounded-[3px]">
                <h2 className="text-2xl sm:text-4xl font-extrabold text-black tracking-tight">
                  {title}
                </h2>
                <p className="mt-5 text-sm sm:text-base leading-relaxed text-neutral-800 whitespace-pre-line">
                  {paragraph}
                </p>
              </div>

              {imagePosition !== "none" && image && (
                <div className="w-full max-w-sm lg:max-w-[400px] shrink-0 overflow-hidden border-2 border-black shadow-xl rounded-[3px] aspect-[3/4]">
                  <img
                    src={image}
                    alt={imageAlt || title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </motion.div>
          </section>
        );
      },
    },
  },
};
