import { z } from "zod";

/** Lo mismo que valida la API al guardar; lo que exige publicar está en utils/seo-check. */
export const blogPostSchema = z.object({
    title: z.string().trim().min(1, "Escribe un título").max(120, "Máximo 120 caracteres"),
    slug: z.union([
        z.literal(""),
        z.string().max(100).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Solo minúsculas, números y guiones"),
    ]),
    excerpt: z.string().max(300, "Máximo 300 caracteres"),
    content: z.string().max(100_000, "El artículo es demasiado largo"),
    coverUrl: z.union([z.literal(""), z.url({ protocol: /^https$/, error: "Pega una URL que empiece por https://" })]),
    coverAlt: z.string().max(160, "Máximo 160 caracteres"),
    tags: z
        .string()
        .refine((text) => text.split(",").filter((tag) => tag.trim()).length <= 8, "Máximo 8 etiquetas")
        .refine((text) => text.split(",").every((tag) => tag.trim().length <= 30), "Cada etiqueta admite 30 caracteres"),
    seoTitle: z.string().max(70, "Máximo 70 caracteres"),
    seoDescription: z.string().max(160, "Máximo 160 caracteres"),
});

export type BlogPostInput = z.infer<typeof blogPostSchema>;

export const blogFiltersSchema = z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(100).optional(),
    search: z.string().trim().max(100).optional(),
});

export type BlogFilters = z.infer<typeof blogFiltersSchema>;

export const publishSchema = z.object({ id: z.uuid(), publishedAt: z.iso.datetime().optional() });
