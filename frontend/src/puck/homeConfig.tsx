import React from "react";
import type { Config, Data, Slot } from "@puckeditor/core";
import { motion } from "framer-motion";
import { ChevronDown, PlayCircle, Quote as QuoteIcon } from "lucide-react";
import {
  HeroSection,
  type HeroSlide,
} from "../components/sections/HeroSection";
import { NatureSection } from "../components/sections/NatureSection";
import { CultureSection } from "../components/sections/CultureSection";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { ImageUploadField } from "./ImageUploadField";
import {
  NAV_TARGET_OPTIONS,
  twBlocksConfig,
  type TwBlocksComponents,
} from "./twBlocks";

export interface SectionBlockProps {
  anchorId?: string;
  background: "white" | "light" | "red" | "forest" | "black";
  paddingY: "sm" | "md" | "lg";
  maxWidth: "narrow" | "normal" | "wide" | "full";
  items: Slot;
}

export interface ColumnsBlockProps {
  layout: "2-equal" | "2-wide-left" | "2-wide-right" | "3-equal";
  gap: "sm" | "md" | "lg";
  verticalAlign: "start" | "center" | "stretch";
  col1: Slot;
  col2: Slot;
  col3: Slot;
}

export interface CardBlockProps {
  background: "white" | "light" | "dark" | "red";
  padding: "sm" | "md" | "lg";
  border: boolean;
  shadow: boolean;
  content: Slot;
}

export interface SpacerBlockProps {
  size: "sm" | "md" | "lg" | "xl";
}

export interface DividerBlockProps {
  tone: "light" | "dark" | "red";
  spacing: "sm" | "md" | "lg";
}

export interface HeadingBlockProps {
  text: string;
  level: "h1" | "h2" | "h3" | "h4";
  size: "sm" | "md" | "lg" | "xl";
  align: "left" | "center" | "right";
  color: "dark" | "light" | "red";
}

export interface RichTextBlockProps {
  content: string;
  color: "dark" | "light";
  align: "left" | "center" | "right";
  maxWidth: "narrow" | "normal" | "full";
}

export interface QuoteBlockProps {
  quote: string;
  author: string;
  role: string;
  theme: "light" | "dark" | "red";
}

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

export interface VideoEmbedBlockProps {
  url: string;
  title: string;
  caption?: string;
}

export interface ButtonBlockProps {
  label: string;
  targetType: "internal" | "external";
  internalTarget: string;
  externalUrl: string;
  variant: "red" | "dark" | "light" | "outline";
  align: "left" | "center" | "right";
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

export type HomeComponents = TwBlocksComponents & {
  SectionBlock: SectionBlockProps;
  ColumnsBlock: ColumnsBlockProps;
  CardBlock: CardBlockProps;
  SpacerBlock: SpacerBlockProps;
  DividerBlock: DividerBlockProps;
  HeadingBlock: HeadingBlockProps;
  RichTextBlock: RichTextBlockProps;
  QuoteBlock: QuoteBlockProps;
  ImageBlock: ImageBlockProps;
  GalleryBlock: GalleryBlockProps;
  VideoEmbedBlock: VideoEmbedBlockProps;
  ButtonBlock: ButtonBlockProps;
  BannerBlock: BannerBlockProps;
  AccordionBlock: AccordionBlockProps;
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

export type HomeCategories =
  | "twblocks"
  | "layout"
  | "typography"
  | "media"
  | "interactive"
  | "school";

export type HomeData = Data<HomeComponents, HomeRootProps>;

export interface HomeMetadata {
  activeSection?: string;
  onSelectNav?: (id: string) => void;
}

function getVideoEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname.startsWith("/embed/")) return url.toString();
      const id = url.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "youtu.be") {
      const id = url.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (host === "vimeo.com") {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id && /^\d+$/.test(id)
        ? `https://player.vimeo.com/video/${id}`
        : null;
    }
    if (host === "player.vimeo.com" && url.pathname.startsWith("/video/")) {
      return url.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const homeConfig: Config<HomeComponents, HomeRootProps, HomeCategories> =
  {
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
      layout: {
        title: "Layout & Colunas",
        components: [
          "SectionBlock",
          "ColumnsBlock",
          "CardBlock",
          "SpacerBlock",
          "DividerBlock",
        ],
      },
      typography: {
        title: "Textos & Títulos",
        components: ["HeadingBlock", "RichTextBlock", "QuoteBlock"],
      },
      media: {
        title: "Mídia & Galeria",
        components: ["ImageBlock", "GalleryBlock", "VideoEmbedBlock"],
      },
      interactive: {
        title: "Botões & Destaques",
        components: ["ButtonBlock", "BannerBlock", "AccordionBlock"],
      },
      school: {
        title: "Seções Prontas da Escola",
        components: ["NatureSection", "CultureSection", "CustomContentSection"],
      },
    },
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
      ...twBlocksConfig,

      SectionBlock: {
        label: "Seção / Container",
        defaultProps: {
          anchorId: "",
          background: "light",
          paddingY: "md",
          maxWidth: "normal",
          items: [],
        },
        fields: {
          anchorId: { type: "text", label: "ID da âncora (opcional)" },
          background: {
            type: "select",
            label: "Cor de fundo",
            options: [
              { label: "Branco", value: "white" },
              { label: "Cinza claro", value: "light" },
              { label: "Vermelho (#8B0000)", value: "red" },
              { label: "Verde Floresta (#101812)", value: "forest" },
              { label: "Preto", value: "black" },
            ],
          },
          paddingY: {
            type: "radio",
            label: "Espaçamento vertical",
            options: [
              { label: "Pequeno", value: "sm" },
              { label: "Médio", value: "md" },
              { label: "Grande", value: "lg" },
            ],
          },
          maxWidth: {
            type: "select",
            label: "Largura do conteúdo",
            options: [
              { label: "Estreita (texto)", value: "narrow" },
              { label: "Padrão (1280px)", value: "normal" },
              { label: "Larga (1440px)", value: "wide" },
              { label: "Tela cheia", value: "full" },
            ],
          },
          items: { type: "slot" },
        },
        render: ({
          anchorId,
          background,
          paddingY,
          maxWidth,
          items: Items,
        }) => {
          const bgMap = {
            white: "bg-white text-neutral-900",
            light: "bg-neutral-100 text-neutral-900",
            red: "bg-[#8B0000] text-white",
            forest: "bg-[#101812] text-white",
            black: "bg-black text-white",
          };
          const padMap = {
            sm: "py-8 sm:py-12",
            md: "py-14 sm:py-20",
            lg: "py-20 sm:py-28",
          };
          const widthMap = {
            narrow: "max-w-3xl",
            normal: "max-w-6xl",
            wide: "max-w-[1440px]",
            full: "max-w-none",
          };

          return (
            <section
              id={anchorId || undefined}
              className={`w-full px-4 sm:px-8 lg:px-12 scroll-mt-16 ${bgMap[background]} ${padMap[paddingY]}`}
            >
              <div className={`mx-auto ${widthMap[maxWidth]}`}>
                <Items className="space-y-6" />
              </div>
            </section>
          );
        },
      },

      ColumnsBlock: {
        label: "Colunas (2 ou 3)",
        defaultProps: {
          layout: "2-equal",
          gap: "md",
          verticalAlign: "start",
          col1: [],
          col2: [],
          col3: [],
        },
        fields: {
          layout: {
            type: "select",
            label: "Disposição das colunas",
            options: [
              { label: "2 colunas iguais (50% / 50%)", value: "2-equal" },
              { label: "2 colunas (66% / 33%)", value: "2-wide-left" },
              { label: "2 colunas (33% / 66%)", value: "2-wide-right" },
              { label: "3 colunas iguais", value: "3-equal" },
            ],
          },
          gap: {
            type: "radio",
            label: "Espaço entre colunas",
            options: [
              { label: "Pequeno", value: "sm" },
              { label: "Médio", value: "md" },
              { label: "Grande", value: "lg" },
            ],
          },
          verticalAlign: {
            type: "radio",
            label: "Alinhamento vertical",
            options: [
              { label: "Topo", value: "start" },
              { label: "Centro", value: "center" },
              { label: "Esticar", value: "stretch" },
            ],
          },
          col1: { type: "slot" },
          col2: { type: "slot" },
          col3: { type: "slot" },
        },
        render: ({
          layout,
          gap,
          verticalAlign,
          col1: Col1,
          col2: Col2,
          col3: Col3,
        }) => {
          const gridColsMap = {
            "2-equal": "grid-cols-1 md:grid-cols-2",
            "2-wide-left": "grid-cols-1 md:grid-cols-[2fr_1fr]",
            "2-wide-right": "grid-cols-1 md:grid-cols-[1fr_2fr]",
            "3-equal": "grid-cols-1 md:grid-cols-3",
          };
          const gapMap = {
            sm: "gap-4",
            md: "gap-6 sm:gap-8",
            lg: "gap-8 sm:gap-12",
          };
          const alignMap = {
            start: "items-start",
            center: "items-center",
            stretch: "items-stretch",
          };

          return (
            <div
              className={`grid w-full ${gridColsMap[layout]} ${gapMap[gap]} ${alignMap[verticalAlign]}`}
            >
              <div className="min-w-0">
                <Col1 className="space-y-4" />
              </div>
              <div className="min-w-0">
                <Col2 className="space-y-4" />
              </div>
              {layout === "3-equal" && (
                <div className="min-w-0">
                  <Col3 className="space-y-4" />
                </div>
              )}
            </div>
          );
        },
      },

      CardBlock: {
        label: "Cartão / Caixa",
        defaultProps: {
          background: "white",
          padding: "md",
          border: true,
          shadow: true,
          content: [],
        },
        fields: {
          background: {
            type: "select",
            label: "Fundo do cartão",
            options: [
              { label: "Branco", value: "white" },
              { label: "Cinza claro", value: "light" },
              { label: "Escuro", value: "dark" },
              { label: "Vermelho (#8B0000)", value: "red" },
            ],
          },
          padding: {
            type: "radio",
            label: "Espaçamento interno",
            options: [
              { label: "Pequeno", value: "sm" },
              { label: "Médio", value: "md" },
              { label: "Grande", value: "lg" },
            ],
          },
          border: {
            type: "radio",
            label: "Mostrar borda",
            options: [
              { label: "Sim", value: true },
              { label: "Não", value: false },
            ],
          },
          shadow: {
            type: "radio",
            label: "Mostrar sombra",
            options: [
              { label: "Sim", value: true },
              { label: "Não", value: false },
            ],
          },
          content: { type: "slot" },
        },
        render: ({ background, padding, border, shadow, content: Content }) => {
          const bgMap = {
            white: "bg-white text-neutral-900",
            light: "bg-neutral-100 text-neutral-900",
            dark: "bg-neutral-900 text-white",
            red: "bg-[#8B0000] text-white",
          };
          const padMap = {
            sm: "p-4 sm:p-5",
            md: "p-6 sm:p-8",
            lg: "p-8 sm:p-12",
          };

          return (
            <div
              className={`rounded-[3px] ${bgMap[background]} ${padMap[padding]} ${
                border
                  ? background === "dark" || background === "red"
                    ? "border border-white/15"
                    : "border border-black/10"
                  : ""
              } ${shadow ? "shadow-xl" : ""}`}
            >
              <Content className="space-y-4" />
            </div>
          );
        },
      },

      SpacerBlock: {
        label: "Espaçador",
        defaultProps: { size: "md" },
        fields: {
          size: {
            type: "radio",
            label: "Altura",
            options: [
              { label: "Pequeno (16px)", value: "sm" },
              { label: "Médio (32px)", value: "md" },
              { label: "Grande (56px)", value: "lg" },
              { label: "Extra (80px)", value: "xl" },
            ],
          },
        },
        render: ({ size }) => {
          const map = { sm: "h-4", md: "h-8", lg: "h-14", xl: "h-20" };
          return <div className={map[size]} aria-hidden="true" />;
        },
      },

      DividerBlock: {
        label: "Linha Divisória",
        defaultProps: { tone: "light", spacing: "md" },
        fields: {
          tone: {
            type: "radio",
            label: "Cor da linha",
            options: [
              { label: "Sutil (clara)", value: "light" },
              { label: "Escura", value: "dark" },
              { label: "Vermelha", value: "red" },
            ],
          },
          spacing: {
            type: "radio",
            label: "Margem",
            options: [
              { label: "Pequena", value: "sm" },
              { label: "Média", value: "md" },
              { label: "Grande", value: "lg" },
            ],
          },
        },
        render: ({ tone, spacing }) => {
          const toneMap = {
            light: "border-white/20",
            dark: "border-black/15",
            red: "border-[#8B0000]",
          };
          const spaceMap = { sm: "my-2", md: "my-6", lg: "my-10" };
          return (
            <hr className={`border-t ${toneMap[tone]} ${spaceMap[spacing]}`} />
          );
        },
      },

      HeadingBlock: {
        label: "Título",
        defaultProps: {
          text: "Novo Título",
          level: "h2",
          size: "lg",
          align: "left",
          color: "dark",
        },
        fields: {
          text: { type: "text", label: "Texto do título" },
          level: {
            type: "select",
            label: "Tag semântica",
            options: [
              { label: "H1 (Principal)", value: "h1" },
              { label: "H2 (Seção)", value: "h2" },
              { label: "H3 (Subtítulo)", value: "h3" },
              { label: "H4 (Menor)", value: "h4" },
            ],
          },
          size: {
            type: "select",
            label: "Tamanho visual",
            options: [
              { label: "Pequeno", value: "sm" },
              { label: "Médio", value: "md" },
              { label: "Grande", value: "lg" },
              { label: "Extra Grande", value: "xl" },
            ],
          },
          align: {
            type: "radio",
            label: "Alinhamento",
            options: [
              { label: "Esquerda", value: "left" },
              { label: "Centro", value: "center" },
              { label: "Direita", value: "right" },
            ],
          },
          color: {
            type: "radio",
            label: "Cor do texto",
            options: [
              { label: "Escuro", value: "dark" },
              { label: "Branco", value: "light" },
              { label: "Vermelho", value: "red" },
            ],
          },
        },
        render: ({ text, level, size, align, color }) => {
          const Tag = level;
          const sizeMap = {
            sm: "text-lg sm:text-xl",
            md: "text-xl sm:text-2xl",
            lg: "text-2xl sm:text-4xl",
            xl: "text-3xl sm:text-5xl",
          };
          const alignMap = {
            left: "text-left",
            center: "text-center",
            right: "text-right",
          };
          const colorMap = {
            dark: "text-neutral-900",
            light: "text-white",
            red: "text-[#8B0000]",
          };

          return (
            <Tag
              className={`font-extrabold tracking-tight leading-tight ${sizeMap[size]} ${alignMap[align]} ${colorMap[color]}`}
            >
              {text}
            </Tag>
          );
        },
      },

      RichTextBlock: {
        label: "Editor de Texto",
        defaultProps: {
          content:
            "<p>Escreva seu conteúdo aqui. Use <strong>negrito</strong>, <em>itálico</em>, listas ou links.</p>",
          color: "dark",
          align: "left",
          maxWidth: "normal",
        },
        fields: {
          content: {
            type: "richtext",
            label: "Conteúdo formatado",
          },
          color: {
            type: "radio",
            label: "Cor do texto",
            options: [
              { label: "Escuro (para fundo claro)", value: "dark" },
              { label: "Claro (para fundo escuro)", value: "light" },
            ],
          },
          align: {
            type: "radio",
            label: "Alinhamento",
            options: [
              { label: "Esquerda", value: "left" },
              { label: "Centro", value: "center" },
              { label: "Direita", value: "right" },
            ],
          },
          maxWidth: {
            type: "select",
            label: "Largura máxima",
            options: [
              { label: "Estreita (leitura)", value: "narrow" },
              { label: "Normal", value: "normal" },
              { label: "Completa", value: "full" },
            ],
          },
        },
        render: ({ content, color, align, maxWidth }) => {
          const colorClass =
            color === "light"
              ? "text-white/90 [&_a]:text-red-300 [&_blockquote]:border-white/40"
              : "text-neutral-800 [&_a]:text-[#8B0000] [&_blockquote]:border-[#8B0000]";
          const alignMap = {
            left: "text-left",
            center: "text-center",
            right: "text-right",
          };
          const widthMap = {
            narrow: "max-w-2xl",
            normal: "max-w-4xl",
            full: "max-w-none",
          };

          return (
            <div
              className={`text-sm sm:text-base leading-relaxed [&_p]:mb-3 [&_p:last-child]:mb-0 [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:pl-4 [&_blockquote]:italic ${colorClass} ${alignMap[align]} ${widthMap[maxWidth]}`}
            >
              {content}
            </div>
          );
        },
      },

      QuoteBlock: {
        label: "Citação / Depoimento",
        defaultProps: {
          quote:
            "A memória viva da aldeia fortalece os passos de quem chega à escola.",
          author: "Nome da liderança ou professor(a)",
          role: "Terra Indígena Salto das Lontras",
          theme: "light",
        },
        fields: {
          quote: { type: "textarea", label: "Frase / Citação" },
          author: { type: "text", label: "Autor" },
          role: { type: "text", label: "Descrição / Papel (opcional)" },
          theme: {
            type: "radio",
            label: "Estilo",
            options: [
              { label: "Claro", value: "light" },
              { label: "Escuro", value: "dark" },
              { label: "Vermelho", value: "red" },
            ],
          },
        },
        render: ({ quote, author, role, theme }) => {
          const themeMap = {
            light: "bg-white text-neutral-900 border-l-4 border-[#8B0000]",
            dark: "bg-neutral-900 text-white border-l-4 border-[#E51E2B]",
            red: "bg-[#8B0000] text-white border-l-4 border-white",
          };
          return (
            <blockquote
              className={`p-6 sm:p-8 shadow-md rounded-[3px] ${themeMap[theme]}`}
            >
              <QuoteIcon className="h-6 w-6 opacity-50 mb-3" />
              <p className="text-base sm:text-xl font-medium italic leading-relaxed">
                “{quote}”
              </p>
              {(author || role) && (
                <footer className="mt-4 text-xs sm:text-sm opacity-80">
                  {author && <strong className="font-bold">{author}</strong>}
                  {author && role && " · "}
                  {role && <span>{role}</span>}
                </footer>
              )}
            </blockquote>
          );
        },
      },

      ImageBlock: {
        label: "Imagem",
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
        render: ({ src, alt, caption, aspect, rounded, shadow }) => {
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
            getItemSummary: (item, i) =>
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
        render: ({ columns, aspect, items }) => {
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

      VideoEmbedBlock: {
        label: "Vídeo (YouTube / Vimeo)",
        defaultProps: {
          url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          title: "Vídeo da comunidade",
          caption: "",
        },
        fields: {
          url: { type: "text", label: "Link do YouTube ou Vimeo (https://)" },
          title: { type: "text", label: "Título para acessibilidade" },
          caption: { type: "text", label: "Legenda (opcional)" },
        },
        render: ({ url, title, caption }) => {
          const embedUrl = getVideoEmbedUrl(url);
          return (
            <figure className="w-full">
              {embedUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-[4px] bg-black shadow-xl">
                  <iframe
                    src={embedUrl}
                    title={title || "Vídeo incorporado"}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-[4px] border border-dashed border-neutral-400 bg-neutral-900/80 p-6 text-center text-sm text-white/75">
                  <PlayCircle className="mb-2 h-8 w-8 opacity-75" />
                  Cole uma URL HTTPS válida do YouTube ou Vimeo.
                </div>
              )}
              {caption && (
                <figcaption className="mt-2 text-xs opacity-75">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        },
      },

      ButtonBlock: {
        label: "Botão / Ação",
        defaultProps: {
          label: "Saiba mais",
          targetType: "internal",
          internalTarget: "visitas",
          externalUrl: "https://",
          variant: "red",
          align: "left",
        },
        fields: {
          label: { type: "text", label: "Texto do botão" },
          targetType: {
            type: "radio",
            label: "Tipo de destino",
            options: [
              { label: "Página / seção do site", value: "internal" },
              { label: "Link externo (https://)", value: "external" },
            ],
          },
          internalTarget: {
            type: "select",
            label: "Destino no site",
            options: NAV_TARGET_OPTIONS,
          },
          externalUrl: { type: "text", label: "URL externa (https://)" },
          variant: {
            type: "select",
            label: "Cor / estilo",
            options: [
              { label: "Vermelho (#8B0000)", value: "red" },
              { label: "Escuro (Preto)", value: "dark" },
              { label: "Claro (Branco)", value: "light" },
              { label: "Contorno", value: "outline" },
            ],
          },
          align: {
            type: "radio",
            label: "Alinhamento",
            options: [
              { label: "Esquerda", value: "left" },
              { label: "Centro", value: "center" },
              { label: "Direita", value: "right" },
            ],
          },
        },
        render: ({
          label,
          targetType,
          internalTarget,
          externalUrl,
          variant,
          align,
          puck,
        }) => {
          const meta = (puck.metadata || {}) as HomeMetadata;
          const variantMap = {
            red: "bg-[#8B0000] hover:bg-[#a30000] text-white",
            dark: "bg-neutral-900 hover:bg-neutral-800 text-white",
            light: "bg-white hover:bg-neutral-100 text-neutral-900",
            outline:
              "border-2 border-current bg-transparent hover:opacity-80 text-current",
          };
          const alignMap = {
            left: "justify-start",
            center: "justify-center",
            right: "justify-end",
          };

          const baseClass = `inline-flex items-center justify-center rounded-[3px] px-6 py-3 text-sm font-bold tracking-wide shadow-md transition-all cursor-pointer ${variantMap[variant]}`;

          if (targetType === "external") {
            const safeHref = externalUrl.startsWith("https://")
              ? externalUrl
              : "#";
            return (
              <div className={`flex w-full ${alignMap[align]}`}>
                <a
                  href={puck.isEditing ? undefined : safeHref}
                  target="_blank"
                  rel="noreferrer"
                  onClick={
                    puck.isEditing ? (e) => e.preventDefault() : undefined
                  }
                  className={baseClass}
                >
                  {label}
                </a>
              </div>
            );
          }

          return (
            <div className={`flex w-full ${alignMap[align]}`}>
              <button
                type="button"
                onClick={() => {
                  if (!puck.isEditing && meta.onSelectNav) {
                    meta.onSelectNav(internalTarget);
                  }
                }}
                className={baseClass}
              >
                {label}
              </button>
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
        }) => {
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
            getItemSummary: (item, i) =>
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
        render: ({ theme, items }) => {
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
          secondaryButtonLabel: {
            type: "text",
            label: "Texto botão secundário",
          },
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
          secondaryButtonLabel: {
            type: "text",
            label: "Texto botão secundário",
          },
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
        label: "Seção Pronta (Texto + Foto)",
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
                  imagePosition === "left"
                    ? "lg:flex-row-reverse"
                    : "lg:flex-row"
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
