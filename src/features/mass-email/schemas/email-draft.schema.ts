import { z } from "zod";

import { EMAIL_TEMPLATE_KEYS, EMAIL_TEMPLATES } from "../constants/email-templates";
import { hasVariables } from "../utils/template-variables";

export const PRICE_DISPLAY_OPTIONS = ["BOTH", "BOB", "USD"] as const;

export type PriceDisplay = (typeof PRICE_DISPLAY_OPTIONS)[number];

/** Un enlace válido: URL http(s) o una variable que se completa por estudiante. */
const isLinkOrVariable = (value: string) => {
    if (hasVariables(value)) return true;
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
};

/** Valores del editor: plantilla, contenido y los campos propios de cada plantilla. */
export const emailDraftSchema = z
    .object({
        template: z.enum(EMAIL_TEMPLATE_KEYS),
        subject: z.string().trim().min(1, "Escribe el asunto").max(200, "Máximo 200 caracteres"),
        body: z.string().trim().min(1, "Escribe el contenido").max(20_000, "El contenido es demasiado largo"),
        ctaLabel: z.string().trim().max(60, "Máximo 60 caracteres"),
        ctaUrl: z.string().trim().max(500, "Máximo 500 caracteres"),
        courseId: z.string(),
        promotionId: z.string(),
        priceDisplay: z.enum(PRICE_DISPLAY_OPTIONS),
        eventTitle: z.string().trim().max(150, "Máximo 150 caracteres"),
        /** Valor de `<input type="datetime-local">` (hora local del navegador). */
        eventDate: z.string(),
        eventUrl: z.string().trim().max(500, "Máximo 500 caracteres"),
        eventDescription: z.string().trim().max(1_000, "Máximo 1000 caracteres"),
        /** Valor de `<input type="date">`. */
        deadline: z.string(),
        surveyUrl: z.string().trim().max(500, "Máximo 500 caracteres"),
    })
    .superRefine((values, ctx) => {
        const required = EMAIL_TEMPLATES[values.template].required;
        const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });

        if (required.includes("course") && !values.courseId) issue("courseId", "Elige el curso");
        if (required.includes("promotion") && !values.promotionId) issue("promotionId", "Elige la promoción");
        if (required.includes("event")) {
            if (!values.eventTitle) issue("eventTitle", "Escribe el título de la clase");
            if (!values.eventDate) issue("eventDate", "Elige fecha y hora");
            if (!values.eventUrl) issue("eventUrl", "Pega el enlace de la clase");
        }
        if (required.includes("deadline") && !values.deadline) issue("deadline", "Elige la fecha de cierre");
        if (required.includes("survey") && !values.surveyUrl) issue("surveyUrl", "Pega el enlace de la encuesta");

        if (values.eventUrl && !isLinkOrVariable(values.eventUrl)) issue("eventUrl", "Debe ser un enlace https://");
        if (values.surveyUrl && !isLinkOrVariable(values.surveyUrl)) issue("surveyUrl", "Debe ser un enlace https://");

        if (values.ctaLabel && !values.ctaUrl) issue("ctaUrl", "El botón necesita un enlace");
        if (values.ctaUrl && !values.ctaLabel) issue("ctaLabel", "Escribe el texto del botón");
        if (values.ctaUrl && !isLinkOrVariable(values.ctaUrl)) issue("ctaUrl", "Usa un enlace https:// o una variable como {{enlace_aula}}");
    });

export type EmailDraftValues = z.infer<typeof emailDraftSchema>;
