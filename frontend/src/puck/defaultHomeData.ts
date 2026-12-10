import { defaultTokens } from "puck-kit";
import { FRAME_TEXTS } from "../data/content";
import {
  DEFAULT_HERO_SLIDES,
  DEFAULT_HERO_TITLE,
} from "../components/sections/HeroSection";
import type { HomeData } from "./homeConfig";

export const DEFAULT_HOME_DATA: HomeData = {
  root: {
    props: {
      title: "Memórias Vivas - Escola Indígena & Natureza",
      tokens: defaultTokens,
      styles: {},
      heroTitle: DEFAULT_HERO_TITLE,
      heroSlides: DEFAULT_HERO_SLIDES,
      showHeroBars: true,
      showHeroCircles: true,
    },
  },
  content: [
    {
      type: "NatureSection",
      props: {
        id: "nature-section-default",
        title: FRAME_TEXTS.section1.title,
        paragraph: FRAME_TEXTS.section1.paragraph,
        backgroundImage: "/images/floresta-bg.png",
        sideImage: "/images/mulher-planta.jpeg",
        sideImageAlt: "Mulher indígena cuidando e contemplando árvore nativa",
        showButtons: true,
        primaryButtonLabel: "Explorar Visitas 360°",
        primaryButtonNavId: "visitas",
        secondaryButtonLabel: "Tradição Oral",
        secondaryButtonNavId: "historias",
      },
    },
    {
      type: "CultureSection",
      props: {
        id: "culture-section-default",
        title: FRAME_TEXTS.section2.title,
        paragraph: FRAME_TEXTS.section2.paragraph,
        sideImage: "/images/amostra.jpeg",
        sideImageAlt: "Celebração cultural tradicional indígena",
        backgroundColor: "#8B0000",
        showButtons: true,
        primaryButtonLabel: "Conhecer a escola",
        primaryButtonNavId: "escola",
        secondaryButtonLabel: "Ver os eventos",
        secondaryButtonNavId: "eventos-escola",
      },
    },
  ],
};