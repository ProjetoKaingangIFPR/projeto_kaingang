import { z } from "zod";

const id = z.string().min(1).max(120);
const shortText = z.string().max(500);
const longText = z.string().max(10000);

// Mesmo critério do tour-schema.ts: nunca persistir Base64 (data:) ou blob:.
const image = z
  .string()
  .max(2048)
  .refine((value) => {
    if (
      value.startsWith("/") &&
      !value.startsWith("//") &&
      !value.includes("\\")
    )
      return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    } catch {
      return false;
    }
  }, "Use uma imagem enviada ao servidor ou uma URL HTTPS.");

const optionalImage = z.union([z.literal(""), image]);
const hexColor = z
  .string()
  .regex(
    /^#[0-9a-fA-F]{3,8}$/,
    "Informe uma cor hexadecimal válida (ex: #8B0000).",
  );

const heroSlideSchema = z.object({
  id: z.string().max(120).optional(),
  src: image,
  alt: shortText,
  title: z.string().max(200).optional(),
});

const natureSectionSchema = z.object({
  type: z.literal("NatureSection"),
  props: z.object({
    id,
    title: shortText,
    paragraph: longText,
    backgroundImage: optionalImage,
    sideImage: optionalImage,
    sideImageAlt: shortText,
    showButtons: z.boolean(),
    primaryButtonLabel: z.string().max(120),
    primaryButtonNavId: z.string().max(120),
    secondaryButtonLabel: z.string().max(120),
    secondaryButtonNavId: z.string().max(120),
  }),
});

const cultureSectionSchema = z.object({
  type: z.literal("CultureSection"),
  props: z.object({
    id,
    title: shortText,
    paragraph: longText,
    sideImage: optionalImage,
    sideImageAlt: shortText,
    backgroundColor: hexColor,
    showButtons: z.boolean(),
    primaryButtonLabel: z.string().max(120),
    primaryButtonNavId: z.string().max(120),
    secondaryButtonLabel: z.string().max(120),
    secondaryButtonNavId: z.string().max(120),
  }),
});

const customContentSectionSchema = z.object({
  type: z.literal("CustomContentSection"),
  props: z.object({
    id,
    anchorId: z.string().max(120).optional(),
    title: shortText,
    paragraph: longText,
    image: optionalImage,
    imageAlt: shortText,
    imagePosition: z.enum(["left", "right", "none"]),
    theme: z.enum(["light", "red", "dark"]),
  }),
});

export const homeSchema = z.object({
  root: z.object({
    props: z.object({
      title: z.string().max(200).optional(),
      heroTitle: z.string().max(1000),
      heroSlides: z.array(heroSlideSchema).max(50),
      showHeroBars: z.boolean(),
      showHeroCircles: z.boolean(),
    }),
  }),
  content: z
    .array(
      z.discriminatedUnion("type", [
        natureSectionSchema,
        cultureSectionSchema,
        customContentSectionSchema,
      ]),
    )
    .max(50),
});

export type HomeData = z.infer<typeof homeSchema>;
