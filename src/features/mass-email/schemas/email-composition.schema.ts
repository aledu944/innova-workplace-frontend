import { z } from "zod";

import { EMAIL_TEMPLATE_KEYS } from "../constants/email-templates";

const promotionPriceSchema = z.object({
    currency: z.enum(["BOB", "USD"]),
    original: z.number().nonnegative(),
    final: z.number().nonnegative(),
});

/** Datos ya resueltos que alimentan las variables (curso, promoción, clase...). */
export const emailContextSchema = z.object({
    course: z
        .object({
            id: z.string(),
            title: z.string(),
            slug: z.string(),
            startDate: z.iso.datetime(),
        })
        .nullable(),
    promotion: z
        .object({
            name: z.string(),
            badge: z.string(),
            endsAt: z.iso.datetime(),
            prices: z.array(promotionPriceSchema),
        })
        .nullable(),
    event: z
        .object({
            title: z.string(),
            startsAt: z.iso.datetime(),
            url: z.string(),
            description: z.string(),
        })
        .nullable(),
    deadline: z.iso.datetime().nullable(),
    surveyUrl: z.string().nullable(),
});

export type EmailContext = z.infer<typeof emailContextSchema>;

/** Correo a enviar: textos con variables + contexto. Es lo que viaja a las server functions. */
export const emailCompositionSchema = z.object({
    template: z.enum(EMAIL_TEMPLATE_KEYS),
    subject: z.string().trim().min(1).max(200),
    body: z.string().trim().min(1).max(20_000),
    ctaLabel: z.string().trim().max(60),
    ctaUrl: z.string().trim().max(500),
    context: emailContextSchema,
});

export type EmailComposition = z.infer<typeof emailCompositionSchema>;
