import React from "react";
import type { ComponentConfig, Config, Data } from "@puckeditor/core";
import {
  createBuilderConfig,
  defaultTokens,
  type Styles,
  type Tokens,
} from "puck-kit";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import {
  DEFAULT_HERO_TITLE,
  HeroSection,
  type HeroSlide,
} from "../components/sections/HeroSection";
import { NatureSection } from "../components/sections/NatureSection";
import { CultureSection } from "../components/sections/CultureSection";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { ImageUploadField } from "./ImageUploadField";
import { NAV_TARGET_OPTIONS, twBlocksConfig } from "./twBlocks";

export interface ImageBlockProps {
  src: string;
  alt: string;
  caption?: string;
  aspect: "auto" | "16/9" | "4/3" | "3/4" | "1/1";
  rounded: boolean;
  shadow: boolean;
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface GalleryBlockProps {
  columns: "2" | "3" | "4";
  aspect: "4/3" | "1/1" | "3/4";
  items: GalleryItem[];
}

export interface BannerBlockProps {
  eyebrow?: string;
  title: string;
  description: string;
  backgroundImage?: string;
  theme: "red" | "forest" | "black";
  buttonLabel?: string;
  buttonTarget: string;
}

export interface AccordionItem {
  question: string;
  answer: string;
}

export interface AccordionBlockProps {
  theme: "light" | "dark";
  items: AccordionItem[];
}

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

export type HomeRootProps = {
  title?: string;
  tokens?: Tokens;
  styles?: Styles;
  heroTitle: string;
  heroSlides: HeroSlide[];
  showHeroBars: boolean;
  showHeroCircles: boolean;
};

export type HomeData = Data<Record<string, any>, HomeRootProps>;

export interface HomeMetadata {
  activeSection?: string;
  onSelectNav?: (id: string) => void;
}

const extraAndSchoolComponents: Record<string, ComponentConfig<any>> = {
  ...twBlocksConfig,

  ImageUploadBlock: {
    label: "Imagem (Upload R2)",
    defaultProps: {
      src: "/images/amostra.jpeg",
      alt: "Imagem da comunidade",
      caption: "",
      aspect: "16/9",
      rounded: true,
      shadow: true,
    },
    fields: {
      src: {
        type: "custom",
        label: "Imagem",
        render: (props) => <ImageUploadField {...props} />,
      },
      alt: { type: "text", label: "Descrição da imagem (alt)" },
      caption: { type: "text", label: "Legenda (opcional)" },
      aspect: {
        type: "select",
        label: "Proporção",
        options: [
          { label: "Original", value: "auto" },
          { label: "Widescreen (16:9)", value: "16/9" },
          { label: "Paisagem (4:3)", value: "4/3" },
          { label: "Retrato (3:4)", value: "3/4" },
          { label: "Quadrada (1:1)", value: "1/1" },
        ],
      },
      rounded: {
        type: "radio",
        label: "Cantos arredondados",
        options: [
          { label: "Sim", value: true },
          { label: "Não", value: false },
        ],
      },
      shadow: {
        type: "radio",
        label: "Sombra",
        options: [
          { label: "Sim", value: true },
          { label: "Não", value: false },
        ],
      },
    },
    render: ({
      src,
      alt,
      caption,
      aspect,
      rounded,
      shadow,
    }: ImageBlockProps) => {
      const aspectMap = {
        auto: "",
        "16/9": "aspect-video",
        "4/3": "aspect-[4/3]",
        "3/4": "aspect-[3/4]",
        "1/1": "aspect-square",
      };

      return (
        <figure className="w-full">
          <div
            className={`overflow-hidden bg-neutral-900 ${aspectMap[aspect]} ${
              rounded ? "rounded-[4px]" : ""
            } ${shadow ? "shadow-xl" : ""}`}
          >
            <img
              src={src || "/images/amostra.jpeg"}
              alt={alt || caption || "Imagem"}
              className={`w-full ${
                aspect === "auto" ? "h-auto" : "h-full object-cover"
              }`}
              loading="lazy"
            />
          </div>
          {caption && (
            <figcaption className="mt-2 text-xs text-neutral-500">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    },
  },

  GalleryBlock: {
    label: "Galeria de Fotos",
    defaultProps: {
      columns: "3",
      aspect: "4/3",
      items: [
        {
          src: "/images/amostra.jpeg",
          alt: "Registro 1",
          caption: "Atividade cultural",
        },
        {
          src: "/images/mulher-planta.jpeg",
          alt: "Registro 2",
          caption: "Contato com a mata",
        },
        {
          src: "/images/floresta-bg.png",
          alt: "Registro 3",
          caption: "Paisagem da região",
        },
      ],
    },
    fields: {
      columns: {
        type: "radio",
        label: "Colunas",
        options: [
          { label: "2 colunas", value: "2" },
          { label: "3 colunas", value: "3" },
          { label: "4 colunas", value: "4" },
        ],
      },
      aspect: {
        type: "radio",
        label: "Formato das fotos",
        options: [
          { label: "4:3", value: "4/3" },
          { label: "1:1", value: "1/1" },
          { label: "3:4", value: "3/4" },
        ],
      },
      items: {
        type: "array",
        label: "Fotos da galeria",
        getItemSummary: (item: GalleryItem, i?: number) =>
          item.caption || item.alt || `Foto ${(i ?? 0) + 1}`,
        defaultItemProps: {
          src: "/images/amostra.jpeg",
          alt: "Foto da galeria",
          caption: "",
        },
        arrayFields: {
          src: {
            type: "custom",
            label: "Imagem",
            render: (props) => <ImageUploadField {...props} />,
          },
          alt: { type: "text", label: "Descrição (alt)" },
          caption: { type: "text", label: "Legenda (opcional)" },
        },
      },
    },
    render: ({ columns, aspect, items }: GalleryBlockProps) => {
      const colsMap = {
        "2": "grid-cols-1 sm:grid-cols-2",
        "3": "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
        "4": "grid-cols-2 lg:grid-cols-4",
      };
      const aspectMap = {
        "4/3": "aspect-[4/3]",
        "1/1": "aspect-square",
        "3/4": "aspect-[3/4]",
      };

      return (
        <div className={`grid gap-4 ${colsMap[columns]}`}>
          {items.map((item, idx) => (
            <figure
              key={`${idx}-${item.src}`}
              className="overflow-hidden rounded-[3px] bg-black/5 shadow-md"
            >
              <div className={`${aspectMap[aspect]} overflow-hidden`}>
                <img
                  src={item.src || "/images/amostra.jpeg"}
                  alt={item.alt || item.caption || `Foto ${idx + 1}`}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                  loading="lazy"
                />
              </div>
              {item.caption && (
                <figcaption className="bg-white/95 px-3 py-2 text-xs font-medium text-neutral-800">
                  {item.caption}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      );
    },
  },

  BannerBlock: {
    label: "Banner de Destaque",
    defaultProps: {
      eyebrow: "ESCOLA KAINGANG SEGSÕ THÁN SÁ",
      title: "Conheça nosso acervo cultural e histórico",
      description:
        "Acesse registros, histórias contadas pela comunidade e o passeio virtual em 360 graus.",
      backgroundImage: "",
      theme: "red",
      buttonLabel: "Explorar agora",
      buttonTarget: "visitas",
    },
    fields: {
      eyebrow: { type: "text", label: "Subtítulo acima (opcional)" },
      title: { type: "text", label: "Título principal" },
      description: { type: "textarea", label: "Descrição" },
      backgroundImage: {
        type: "custom",
        label: "Imagem de fundo (opcional)",
        render: (props) => <ImageUploadField {...props} />,
      },
      theme: {
        type: "radio",
        label: "Cor base",
        options: [
          { label: "Vermelho", value: "red" },
          { label: "Floresta", value: "forest" },
          { label: "Preto", value: "black" },
        ],
      },
      buttonLabel: { type: "text", label: "Texto do botão (opcional)" },
      buttonTarget: {
        type: "select",
        label: "Destino do botão",
        options: NAV_TARGET_OPTIONS,
      },
    },
    render: ({
      eyebrow,
      title,
      description,
      backgroundImage,
      theme,
      buttonLabel,
      buttonTarget,
      puck,
    }: BannerBlockProps & { puck: any }) => {
      const meta = (puck.metadata || {}) as HomeMetadata;
      const themeMap = {
        red: "bg-[#8B0000]",
        forest: "bg-[#101812]",
        black: "bg-neutral-950",
      };

      return (
        <section
          className={`relative w-full overflow-hidden py-14 sm:py-20 px-6 sm:px-12 text-white ${themeMap[theme]}`}
        >
          {backgroundImage && (
            <>
              <img
                src={backgroundImage}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
              <div className="absolute inset-0 bg-black/50" />
            </>
          )}
          <div className="relative z-10 mx-auto max-w-4xl text-center">
            {eyebrow && (
              <p className="text-xs font-bold uppercase tracking-widest text-white/75 mb-3">
                {eyebrow}
              </p>
            )}
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {title}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-white/85 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>
            {buttonLabel && (
              <button
                type="button"
                onClick={() => {
                  if (!puck.isEditing && meta.onSelectNav) {
                    meta.onSelectNav(buttonTarget);
                  }
                }}
                className="mt-7 inline-flex items-center justify-center rounded-[3px] bg-white px-6 py-3 text-sm font-bold text-neutral-950 shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
              >
                {buttonLabel}
              </button>
            )}
          </div>
        </section>
      );
    },
  },

  AccordionBlock: {
    label: "Perguntas / Acordeão",
    defaultProps: {
      theme: "light",
      items: [
        {
          question: "Como funciona a visita virtual 360°?",
          answer:
            "Você pode navegar pela planta baixa interativa e clicar nos pontos panorâmicos da escola e da aldeia.",
        },
        {
          question: "Como agendar uma visita presencial?",
          answer:
            "Entre em contato pelos canais informados no rodapé da página.",
        },
      ],
    },
    fields: {
      theme: {
        type: "radio",
        label: "Tema",
        options: [
          { label: "Claro", value: "light" },
          { label: "Escuro", value: "dark" },
        ],
      },
      items: {
        type: "array",
        label: "Itens",
        getItemSummary: (item: AccordionItem, i?: number) =>
          item.question || `Item ${(i ?? 0) + 1}`,
        defaultItemProps: {
          question: "Nova pergunta",
          answer: "Resposta aqui.",
        },
        arrayFields: {
          question: { type: "text", label: "Pergunta / Título" },
          answer: { type: "textarea", label: "Resposta / Conteúdo" },
        },
      },
    },
    render: ({ theme, items }: AccordionBlockProps) => {
      const isDark = theme === "dark";
      return (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <details
              key={`${idx}-${item.question}`}
              className={`group rounded-[3px] border p-4 sm:p-5 ${
                isDark
                  ? "border-white/15 bg-neutral-900 text-white"
                  : "border-black/10 bg-white text-neutral-900 shadow-sm"
              }`}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-sm sm:text-base">
                <span>{item.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <p
                className={`mt-3 text-sm leading-relaxed whitespace-pre-line ${
                  isDark ? "text-white/80" : "text-neutral-700"
                }`}
              >
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      );
    },
  },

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
    render: ({ puck, ...props }: NatureBlockProps & { puck: any }) => {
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
      primaryButtonLabel: "Conhecer a escola",
      primaryButtonNavId: "escola",
      secondaryButtonLabel: "Ver os eventos",
      secondaryButtonNavId: "eventos-escola",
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
    render: ({ puck, ...props }: CultureBlockProps & { puck: any }) => {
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
    label: "Seção Pronta (Texto + Foto)",
    defaultProps: {
      anchorId: "nova-secao",
      title: "Título da Seção",
      paragraph: "Escreva aqui o conteúdo desta nova seção da página inicial.",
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
    }: CustomContentSectionProps & { puck: any }) => {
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
};

const baseKit = createBuilderConfig({
  tokens: defaultTokens,
  components: extraAndSchoolComponents,
  categories: {
    twblocks: {
      title: "Seções Completas (twblocks)",
      components: [
        "FeatureGridBlock",
        "MediaSplitBlock",
        "StatsBlock",
        "TimelineBlock",
        "TestimonialsBlock",
      ],
    },
    extras: {
      title: "Extras & Upload R2",
      components: [
        "ImageUploadBlock",
        "GalleryBlock",
        "BannerBlock",
        "AccordionBlock",
      ],
    },
    school: {
      title: "Seções da Escola Kaingang",
      components: ["NatureSection", "CultureSection", "CustomContentSection"],
    },
  },
});

const kitRoot = baseKit.root!;
const KitRootRender = kitRoot.render!;

baseKit.root = {
  fields: {
    ...kitRoot.fields,
    heroTitle: {
      type: "textarea",
      label: "Texto principal sobre o Hero (use Enter para quebrar linha)",
    },
    heroSlides: {
      type: "array",
      label: "Slides do Hero",
      getItemSummary: (item: HeroSlide, i?: number) =>
        item.alt || `Slide ${(i ?? 0) + 1}`,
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
    ...kitRoot.defaultProps,
    title: "Memórias Vivas - Escola Indígena & Natureza",
    heroTitle: DEFAULT_HERO_TITLE,
    heroSlides: [],
    showHeroBars: true,
    showHeroCircles: true,
  },
  render: (rootProps: any) => {
    const {
      children,
      heroTitle,
      heroSlides,
      showHeroBars,
      showHeroCircles,
      puck,
    } = rootProps;
    const meta = (puck.metadata || {}) as HomeMetadata;
    const handleNav = meta.onSelectNav || (() => {});

    return (
      <KitRootRender {...rootProps}>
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
      </KitRootRender>
    );
  },
};

export const homeConfig: Config = baseKit;
