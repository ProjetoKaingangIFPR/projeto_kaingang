import { z } from "zod";

const id = z.string().min(1).max(120);
const shortText = z.string().max(500);
const optionalImage = z.union([
  z.literal(""),
  z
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
    }, "Use uma imagem enviada ao servidor ou uma URL HTTPS."),
]);

const heroSlideSchema = z.object({
  id: z.string().max(120).optional(),
  src: optionalImage.optional(),
  desktopSrc: optionalImage.optional(),
  mobileSrc: optionalImage.optional(),
  alt: shortText,
  title: z.string().max(200).optional(),
});

const IMAGE_KEYS = new Set([
  "src",
  "desktopSrc",
  "mobileSrc",
  "backgroundImage",
  "sideImage",
  "image",
  "avatar",
]);

function isSafeImageValue(value: string): boolean {
  if (value === "") return true;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\"))
    return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validateSafePayload(
  value: unknown,
  ctx: z.RefinementCtx,
  depth = 0,
  keyName?: string,
  inStyles = false,
): void {
  if (depth > 16) {
    ctx.addIssue({
      code: "custom",
      message: "Estrutura da página muito profunda.",
    });
    return;
  }

  if (typeof value === "string") {
    if (value.length > 20000) {
      ctx.addIssue({
        code: "custom",
        message: "Texto excede o limite permitido.",
      });
      return;
    }
    if (
      /(^|\s|["'=:(])(data:|blob:|javascript:|vbscript:)/i.test(value.trim())
    ) {
      ctx.addIssue({
        code: "custom",
        message: "URL ou mídia embutida não permitida.",
      });
      return;
    }
    if (
      !inStyles &&
      keyName &&
      IMAGE_KEYS.has(keyName) &&
      !isSafeImageValue(value)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Use uma imagem enviada ao servidor ou uma URL HTTPS.",
      });
    }
    return;
  }

  if (Array.isArray(value)) {
    if (value.length > 100) {
      ctx.addIssue({
        code: "custom",
        message: "Lista excede o limite de itens.",
      });
      return;
    }
    for (const item of value)
      validateSafePayload(item, ctx, depth + 1, undefined, inStyles);
    return;
  }

  if (value && typeof value === "object") {
    for (const [key, entry] of Object.entries(value)) {
      validateSafePayload(
        entry,
        ctx,
        depth + 1,
        key,
        inStyles || key === "styles",
      );
    }
  }
}

const componentNodeSchema = z.object({
  type: z.string().min(1).max(80),
  props: z.object({ id }).passthrough(),
});

export const homeSchema = z
  .object({
    root: z.object({
      props: z
        .object({
          title: z.string().max(200).optional(),
          heroTitle: z.string().max(1000),
          heroSlides: z.array(heroSlideSchema).max(50),
          showHeroBars: z.boolean(),
          showHeroCircles: z.boolean(),
        })
        .passthrough(),
    }),
    content: z.array(componentNodeSchema).max(50),
  })
  .passthrough()
  .superRefine((data, ctx) => {
    validateSafePayload(data.root.props, ctx);
    validateSafePayload(data.content, ctx);
  });

export type HomeData = z.infer<typeof homeSchema>;
