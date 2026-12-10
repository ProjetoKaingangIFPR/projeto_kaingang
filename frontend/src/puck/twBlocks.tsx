import React from "react";
import type { ComponentConfig } from "@puckeditor/core";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  MapPin,
  School,
  Sparkles,
  Trees,
  Users,
} from "lucide-react";
import { ImageUploadField } from "./ImageUploadField";

export const NAV_TARGET_OPTIONS = [
  { label: "Visitas Virtuais 360° (/visitas-virtuais)", value: "visitas" },
  { label: "Conhecer a escola (/memorias-da-escola)", value: "escola" },
  {
    label: "Eventos da escola (/memorias-da-escola#semanas-culturais)",
    value: "eventos-escola",
  },
  { label: "Histórias contadas (/historias-contadas)", value: "historias" },
  { label: "Sobre o site (/sobre)", value: "sobre" },
  { label: "Manual de Conduta / Rodapé (#manual)", value: "manual" },
  { label: "Contato / Rodapé (#contato)", value: "contato" },
  { label: "Topo da página (#inicio)", value: "inicio" },
];

type IconKey =
  | "school"
  | "book"
  | "compass"
  | "users"
  | "trees"
  | "sparkles"
  | "calendar"
  | "mappin"
  | "award";

const ICON_MAP: Record<IconKey, React.ComponentType<{ className?: string }>> = {
  school: School,
  book: BookOpen,
  compass: Compass,
  users: Users,
  trees: Trees,
  sparkles: Sparkles,
  calendar: Calendar,
  mappin: MapPin,
  award: Award,
};

const ICON_OPTIONS: { label: string; value: IconKey }[] = [
  { label: "Escola", value: "school" },
  { label: "Livro / Histórias", value: "book" },
  { label: "Bússola / Visita 360°", value: "compass" },
  { label: "Comunidade / Pessoas", value: "users" },
  { label: "Floresta / Natureza", value: "trees" },
  { label: "Cultura / Destaque", value: "sparkles" },
  { label: "Calendário / Eventos", value: "calendar" },
  { label: "Localização / Mapa", value: "mappin" },
  { label: "Reconhecimento / Medalha", value: "award" },
];

export interface FeatureGridBlockProps {
  badge?: string;
  title: string;
  subtitle?: string;
  columns: "2" | "3" | "4";
  theme: "light" | "dark" | "red";
  items: { icon: IconKey; title: string; description: string }[];
}

export interface StatsBlockProps {
  title?: string;
  theme: "light" | "dark" | "red";
  items: { value: string; label: string; detail?: string }[];
}

export interface TimelineBlockProps {
  badge?: string;
  title: string;
  theme: "light" | "dark";
  items: {
    year: string;
    title: string;
    description: string;
    image?: string;
  }[];
}

export interface TestimonialsBlockProps {
  title: string;
  subtitle?: string;
  theme: "light" | "dark";
  items: {
    quote: string;
    name: string;
    role: string;
    avatar?: string;
  }[];
}

export interface MediaSplitBlockProps {
  badge?: string;
  title: string;
  description: string;
  bullets: { text: string }[];
  image: string;
  imageAlt: string;
  imageSide: "left" | "right";
  theme: "white" | "light" | "dark" | "red";
  buttonLabel?: string;
  buttonTarget: string;
}

export type TwBlocksComponents = {
  FeatureGridBlock: FeatureGridBlockProps;
  StatsBlock: StatsBlockProps;
  TimelineBlock: TimelineBlockProps;
  TestimonialsBlock: TestimonialsBlockProps;
  MediaSplitBlock: MediaSplitBlockProps;
};

type MetadataWithNav = { onSelectNav?: (id: string) => void };

export const twBlocksConfig: {
  [K in keyof TwBlocksComponents]: ComponentConfig<TwBlocksComponents[K]>;
} = {
  FeatureGridBlock: {
    label: "Grade de Destaques (Ícones)",
    defaultProps: {
      badge: "PILARES DO PROJETO",
      title: "O que você encontra no portal",
      subtitle:
        "Um espaço construído junto à comunidade escolar para preservar saberes, território e memória.",
      columns: "3",
      theme: "light",
      items: [
        {
          icon: "compass",
          title: "Visitas Virtuais 360°",
          description:
            "Navegue pela planta baixa da escola e explore os espaços em imagens panorâmicas.",
        },
        {
          icon: "book",
          title: "Tradição Oral",
          description:
            "Registros em áudio, vídeo e fotografias das histórias contadas pelos mais velhos.",
        },
        {
          icon: "school",
          title: "Memórias da Escola",
          description:
            "Acompanhe semanas culturais, projetos pedagógicos e acontecimentos por ano.",
        },
      ],
    },
    fields: {
      badge: { type: "text", label: "Etiqueta superior (opcional)" },
      title: { type: "text", label: "Título da seção" },
      subtitle: { type: "textarea", label: "Subtítulo (opcional)" },
      columns: {
        type: "radio",
        label: "Colunas",
        options: [
          { label: "2 colunas", value: "2" },
          { label: "3 colunas", value: "3" },
          { label: "4 colunas", value: "4" },
        ],
      },
      theme: {
        type: "radio",
        label: "Tema",
        options: [
          { label: "Claro", value: "light" },
          { label: "Escuro", value: "dark" },
          { label: "Vermelho", value: "red" },
        ],
      },
      items: {
        type: "array",
        label: "Cards de destaque",
        getItemSummary: (item, i) => item.title || `Item ${(i ?? 0) + 1}`,
        defaultItemProps: {
          icon: "sparkles",
          title: "Novo destaque",
          description: "Descrição breve do destaque.",
        },
        arrayFields: {
          icon: {
            type: "select",
            label: "Ícone",
            options: ICON_OPTIONS,
          },
          title: { type: "text", label: "Título" },
          description: { type: "textarea", label: "Descrição" },
        },
      },
    },
    render: ({ badge, title, subtitle, columns, theme, items }) => {
      const sectionCls =
        theme === "red"
          ? "bg-[#8B0000] text-white"
          : theme === "dark"
            ? "bg-[#101812] text-white"
            : "bg-neutral-50 text-neutral-900";
      const cardCls =
        theme === "light"
          ? "bg-white border border-black/10 text-neutral-900 shadow-sm"
          : "bg-white/10 border border-white/15 text-white backdrop-blur-sm";
      const colsCls =
        columns === "2"
          ? "grid-cols-1 md:grid-cols-2"
          : columns === "4"
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            : "grid-cols-1 md:grid-cols-3";

      return (
        <section
          className={`w-full py-16 sm:py-24 px-4 sm:px-8 lg:px-16 ${sectionCls}`}
        >
          <div className="mx-auto max-w-6xl">
            <div className="max-w-2xl mb-10 sm:mb-14">
              {badge && (
                <span className="inline-block rounded-full bg-[#8B0000] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white mb-3">
                  {badge}
                </span>
              )}
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-3 text-sm sm:text-base opacity-80 leading-relaxed">
                  {subtitle}
                </p>
              )}
            </div>

            <div className={`grid gap-6 ${colsCls}`}>
              {items.map((item, idx) => {
                const Icon = ICON_MAP[item.icon] || Sparkles;
                return (
                  <div
                    key={`${idx}-${item.title}`}
                    className={`rounded-[4px] p-6 sm:p-7 transition-transform hover:-translate-y-0.5 ${cardCls}`}
                  >
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-[3px] bg-[#8B0000] text-white shadow">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm opacity-80 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      );
    },
  },

  StatsBlock: {
    label: "Números / Estatísticas",
    defaultProps: {
      title: "",
      theme: "dark",
      items: [
        {
          value: "360°",
          label: "Tour Interativo",
          detail: "Ambientes da escola",
        },
        {
          value: "25+",
          label: "Anos de História",
          detail: "Educação escolar indígena",
        },
        {
          value: "100%",
          label: "Memória Viva",
          detail: "Construção comunitária",
        },
      ],
    },
    fields: {
      title: { type: "text", label: "Título acima (opcional)" },
      theme: {
        type: "radio",
        label: "Tema",
        options: [
          { label: "Claro", value: "light" },
          { label: "Escuro", value: "dark" },
          { label: "Vermelho", value: "red" },
        ],
      },
      items: {
        type: "array",
        label: "Indicadores",
        getItemSummary: (item, i) =>
          item.label ? `${item.value} · ${item.label}` : `Item ${(i ?? 0) + 1}`,
        defaultItemProps: {
          value: "100",
          label: "Novo indicador",
          detail: "Breve contexto",
        },
        arrayFields: {
          value: { type: "text", label: "Número / Valor" },
          label: { type: "text", label: "Rótulo" },
          detail: { type: "text", label: "Detalhe (opcional)" },
        },
      },
    },
    render: ({ title, theme, items }) => {
      const sectionCls =
        theme === "red"
          ? "bg-[#8B0000] text-white"
          : theme === "dark"
            ? "bg-neutral-950 text-white"
            : "bg-white text-neutral-900 border-y border-black/10";
      const gridCols =
        items.length >= 4
          ? "grid-cols-2 lg:grid-cols-4"
          : items.length === 2
            ? "grid-cols-1 sm:grid-cols-2"
            : "grid-cols-1 sm:grid-cols-3";

      return (
        <section
          className={`w-full py-14 sm:py-20 px-4 sm:px-8 lg:px-16 ${sectionCls}`}
        >
          <div className="mx-auto max-w-6xl">
            {title && (
              <h2 className="text-center text-2xl sm:text-3xl font-extrabold mb-10">
                {title}
              </h2>
            )}
            <div className={`grid gap-8 text-center ${gridCols}`}>
              {items.map((item, idx) => (
                <div key={`${idx}-${item.label}`} className="px-2">
                  <div className="text-4xl sm:text-5xl font-black tracking-tight">
                    {item.value}
                  </div>
                  <div className="mt-2 text-sm sm:text-base font-bold uppercase tracking-wider opacity-90">
                    {item.label}
                  </div>
                  {item.detail && (
                    <div className="mt-1 text-xs sm:text-sm opacity-70">
                      {item.detail}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    },
  },

  TimelineBlock: {
    label: "Linha do Tempo",
    defaultProps: {
      badge: "NOSSA TRAJETÓRIA",
      title: "Marcos da Escola e da Comunidade",
      theme: "light",
      items: [
        {
          year: "Início",
          title: "Primeiras aulas na aldeia",
          description:
            "Organização da comunidade para garantir o ensino bilíngue e o fortalecimento da língua Kaingang.",
          image: "",
        },
        {
          year: "Hoje",
          title: "Memórias Vivas Digital",
          description:
            "Preservação digital de fotografias, narrativas orais e espaços físicos da Escola Segsõ Thán Sá.",
          image: "",
        },
      ],
    },
    fields: {
      badge: { type: "text", label: "Etiqueta superior (opcional)" },
      title: { type: "text", label: "Título" },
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
        label: "Marcos históricos",
        getItemSummary: (item, i) =>
          item.year ? `${item.year} — ${item.title}` : `Marco ${(i ?? 0) + 1}`,
        defaultItemProps: {
          year: "2026",
          title: "Novo marco",
          description: "Descreva o acontecimento.",
          image: "",
        },
        arrayFields: {
          year: { type: "text", label: "Ano ou época" },
          title: { type: "text", label: "Título" },
          description: { type: "textarea", label: "Descrição" },
          image: {
            type: "custom",
            label: "Foto (opcional)",
            render: (props) => <ImageUploadField {...props} />,
          },
        },
      },
    },
    render: ({ badge, title, theme, items }) => {
      const isDark = theme === "dark";
      return (
        <section
          className={`w-full py-16 sm:py-24 px-4 sm:px-8 lg:px-16 ${
            isDark
              ? "bg-[#101812] text-white"
              : "bg-neutral-100 text-neutral-900"
          }`}
        >
          <div className="mx-auto max-w-4xl">
            {badge && (
              <p className="text-xs font-bold uppercase tracking-widest text-[#E51E2B] mb-2">
                {badge}
              </p>
            )}
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-12">
              {title}
            </h2>

            <div
              className={`relative border-l-2 pl-6 sm:pl-8 space-y-10 ${
                isDark ? "border-white/20" : "border-[#8B0000]/30"
              }`}
            >
              {items.map((item, idx) => (
                <div key={`${idx}-${item.title}`} className="relative">
                  <span className="absolute -left-[33px] sm:-left-[41px] top-1.5 h-4 w-4 rounded-full border-2 border-white bg-[#8B0000] shadow" />
                  <span className="inline-block rounded bg-[#8B0000] px-2.5 py-0.5 text-xs font-bold text-white mb-2">
                    {item.year}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-sm sm:text-base opacity-80 leading-relaxed whitespace-pre-line">
                    {item.description}
                  </p>
                  {item.image && (
                    <div className="mt-4 max-w-md overflow-hidden rounded-[3px] border border-black/15 shadow-md aspect-video">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    },
  },

  TestimonialsBlock: {
    label: "Depoimentos da Comunidade",
    defaultProps: {
      title: "Vozes da Comunidade",
      subtitle: "Relatos de professores, lideranças e estudantes.",
      theme: "light",
      items: [
        {
          quote:
            "Registrar nossas memórias permite que os jovens conheçam a força de quem construiu a escola.",
          name: "Nome do(a) Educador(a)",
          role: "Professor(a) · Escola Segsõ Thán Sá",
          avatar: "",
        },
        {
          quote:
            "A língua e a cultura vivem quando são ensinadas com respeito no dia a dia da aldeia.",
          name: "Nome da Liderança",
          role: "Terra Indígena Salto das Lontras",
          avatar: "",
        },
      ],
    },
    fields: {
      title: { type: "text", label: "Título" },
      subtitle: { type: "text", label: "Subtítulo (opcional)" },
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
        label: "Depoimentos",
        getItemSummary: (item, i) => item.name || `Depoimento ${(i ?? 0) + 1}`,
        defaultItemProps: {
          quote: "Depoimento aqui.",
          name: "Nome",
          role: "Função / Comunidade",
          avatar: "",
        },
        arrayFields: {
          quote: { type: "textarea", label: "Depoimento" },
          name: { type: "text", label: "Nome" },
          role: { type: "text", label: "Papel / Descrição" },
          avatar: {
            type: "custom",
            label: "Foto (opcional)",
            render: (props) => <ImageUploadField {...props} />,
          },
        },
      },
    },
    render: ({ title, subtitle, theme, items }) => {
      const isDark = theme === "dark";
      const gridCols =
        items.length === 1
          ? "grid-cols-1 max-w-2xl mx-auto"
          : items.length === 2
            ? "grid-cols-1 md:grid-cols-2"
            : "grid-cols-1 md:grid-cols-3";

      return (
        <section
          className={`w-full py-16 sm:py-24 px-4 sm:px-8 lg:px-16 ${
            isDark ? "bg-neutral-950 text-white" : "bg-white text-neutral-900"
          }`}
        >
          <div className="mx-auto max-w-6xl">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                {title}
              </h2>
              {subtitle && (
                <p className="mt-3 text-sm sm:text-base opacity-75">
                  {subtitle}
                </p>
              )}
            </div>

            <div className={`grid gap-6 ${gridCols}`}>
              {items.map((item, idx) => (
                <blockquote
                  key={`${idx}-${item.name}`}
                  className={`flex flex-col justify-between rounded-[4px] p-6 sm:p-8 ${
                    isDark
                      ? "bg-neutral-900 border border-white/10"
                      : "bg-neutral-50 border border-black/10 shadow-sm"
                  }`}
                >
                  <p className="text-sm sm:text-base leading-relaxed italic opacity-90">
                    “{item.quote}”
                  </p>
                  <footer className="mt-6 flex items-center gap-3">
                    {item.avatar && (
                      <img
                        src={item.avatar}
                        alt={item.name}
                        className="h-11 w-11 rounded-full object-cover border border-black/20"
                        loading="lazy"
                      />
                    )}
                    <div>
                      <div className="text-sm font-bold">{item.name}</div>
                      {item.role && (
                        <div className="text-xs opacity-70">{item.role}</div>
                      )}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      );
    },
  },

  MediaSplitBlock: {
    label: "Mídia + Texto + Tópicos",
    defaultProps: {
      badge: "DESTAQUE",
      title: "Educação, Território e Identidade",
      description:
        "Apresente uma iniciativa, oficina ou tema importante combinando fotografia, texto e uma lista objetiva de pontos.",
      bullets: [
        { text: "Ensino bilíngue e valorização cultural" },
        { text: "Integração com a natureza ao redor da escola" },
        { text: "Participação ativa das famílias e anciãos" },
      ],
      image: "/images/mulher-planta.jpeg",
      imageAlt: "Registro da comunidade escolar",
      imageSide: "right",
      theme: "white",
      buttonLabel: "Saiba mais",
      buttonTarget: "sobre",
    },
    fields: {
      badge: { type: "text", label: "Etiqueta (opcional)" },
      title: { type: "text", label: "Título" },
      description: { type: "textarea", label: "Texto descritivo" },
      bullets: {
        type: "array",
        label: "Lista de tópicos",
        getItemSummary: (item, i) => item.text || `Tópico ${(i ?? 0) + 1}`,
        defaultItemProps: { text: "Novo tópico" },
        arrayFields: {
          text: { type: "text", label: "Texto do tópico" },
        },
      },
      image: {
        type: "custom",
        label: "Imagem",
        render: (props) => <ImageUploadField {...props} />,
      },
      imageAlt: { type: "text", label: "Descrição da imagem (alt)" },
      imageSide: {
        type: "radio",
        label: "Lado da imagem",
        options: [
          { label: "Direita", value: "right" },
          { label: "Esquerda", value: "left" },
        ],
      },
      theme: {
        type: "select",
        label: "Fundo",
        options: [
          { label: "Branco", value: "white" },
          { label: "Cinza claro", value: "light" },
          { label: "Verde Floresta", value: "dark" },
          { label: "Vermelho", value: "red" },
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
      badge,
      title,
      description,
      bullets,
      image,
      imageAlt,
      imageSide,
      theme,
      buttonLabel,
      buttonTarget,
      puck,
    }) => {
      const meta = (puck.metadata || {}) as MetadataWithNav;
      const bgCls =
        theme === "red"
          ? "bg-[#8B0000] text-white"
          : theme === "dark"
            ? "bg-[#101812] text-white"
            : theme === "light"
              ? "bg-neutral-100 text-neutral-900"
              : "bg-white text-neutral-900";

      return (
        <section
          className={`w-full py-16 sm:py-24 px-4 sm:px-8 lg:px-16 ${bgCls}`}
        >
          <div
            className={`mx-auto max-w-6xl flex flex-col ${
              imageSide === "left" ? "lg:flex-row-reverse" : "lg:flex-row"
            } items-center gap-10 lg:gap-14`}
          >
            <div className="flex-1">
              {badge && (
                <span className="inline-block rounded-full bg-[#8B0000] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-white mb-3 border border-white/20">
                  {badge}
                </span>
              )}
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {title}
              </h2>
              <p className="mt-4 text-sm sm:text-base opacity-85 leading-relaxed whitespace-pre-line">
                {description}
              </p>

              {bullets.length > 0 && (
                <ul className="mt-6 space-y-2.5">
                  {bullets.map((b, idx) => (
                    <li
                      key={`${idx}-${b.text}`}
                      className="flex items-start gap-2.5 text-sm sm:text-base"
                    >
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#E51E2B]" />
                      <span>{b.text}</span>
                    </li>
                  ))}
                </ul>
              )}

              {buttonLabel && (
                <button
                  type="button"
                  onClick={() => {
                    if (!puck.isEditing && meta.onSelectNav) {
                      meta.onSelectNav(buttonTarget);
                    }
                  }}
                  className={`mt-7 inline-flex items-center gap-2 rounded-[3px] px-6 py-3 text-sm font-bold shadow-md transition-all cursor-pointer ${
                    theme === "red"
                      ? "bg-white text-neutral-900 hover:bg-neutral-100"
                      : "bg-[#8B0000] text-white hover:bg-[#a30000]"
                  }`}
                >
                  <span>{buttonLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="w-full max-w-md lg:max-w-lg shrink-0 overflow-hidden rounded-[4px] border border-black/15 shadow-xl aspect-[4/3]">
              <img
                src={image || "/images/amostra.jpeg"}
                alt={imageAlt || title}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </section>
      );
    },
  },
};
