import { z } from "zod";

import { CERTIFICATE_FILTERS, RECIPIENT_AUDIENCES } from "../constants/audiences";

/** Valores del formulario de destinatarios (fechas de `<input type="date">`, vacías = sin filtro). */
export const recipientFiltersFormSchema = z
    .object({
        audience: z.enum(RECIPIENT_AUDIENCES),
        courseIds: z.array(z.string()),
        certificate: z.enum(CERTIFICATE_FILTERS),
        enrolledFrom: z.string(),
        enrolledTo: z.string(),
        inactiveSince: z.string(),
    })
    .superRefine((values, ctx) => {
        if (values.audience === "COURSES" && values.courseIds.length === 0) {
            ctx.addIssue({ code: "custom", path: ["courseIds"], message: "Agrega al menos un curso" });
        }
        if (values.audience === "INACTIVE" && !values.inactiveSince) {
            ctx.addIssue({ code: "custom", path: ["inactiveSince"], message: "Elige desde cuándo están inactivos" });
        }
        if (values.enrolledFrom && values.enrolledTo && values.enrolledFrom > values.enrolledTo) {
            ctx.addIssue({ code: "custom", path: ["enrolledTo"], message: "Debe ser posterior a la fecha inicial" });
        }
    });

export type RecipientFiltersFormValues = z.infer<typeof recipientFiltersFormSchema>;

/** Filtros tal como los recibe el backend (`GET /mass-email/recipients`). */
export const recipientFiltersQuerySchema = z.object({
    audience: z.enum(RECIPIENT_AUDIENCES),
    courseIds: z.array(z.uuid()).max(50).optional(),
    certificate: z.enum(CERTIFICATE_FILTERS).optional(),
    enrolledFrom: z.iso.datetime().optional(),
    enrolledTo: z.iso.datetime().optional(),
    inactiveSince: z.iso.datetime().optional(),
});

export type RecipientFiltersQuery = z.infer<typeof recipientFiltersQuerySchema>;
