import { z } from "zod";

import { extractYoutubeId } from "@/shared/helpers/youtube";

const optionalUrl = (message: string) => z.string().url(message).or(z.literal(""));

export const sectionSchema = z.object({
    title: z.string().trim().min(1, "El título de la sección es requerido").max(120, "Máximo 120 caracteres"),
});

export const lessonSchema = z.object({
    title: z.string().trim().min(1, "El título de la clase es requerido").max(160, "Máximo 160 caracteres"),
    videoUrl: z
        .string()
        .refine((value) => value === "" || extractYoutubeId(value) !== null, "Debe ser un enlace válido de YouTube"),
    notes: z.string(),
    resourceUrl: optionalUrl("Debe ser una URL válida"),
});

export const resourcesSchema = z.object({
    repositoryUrl: optionalUrl("Debe ser una URL válida"),
    slidesUrl: optionalUrl("Debe ser una URL válida"),
    docs: z.array(
        z.object({
            label: z.string().trim().min(1, "La etiqueta es requerida").max(80, "Máximo 80 caracteres"),
            url: z.string().url("Debe ser una URL válida"),
        }),
    ),
});

export type SectionInput = z.infer<typeof sectionSchema>;
export type LessonInput = z.infer<typeof lessonSchema>;
export type ResourcesInput = z.infer<typeof resourcesSchema>;
