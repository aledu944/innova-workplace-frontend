import { z } from "zod";

const percentSchema = (label: string) =>
    z
        .number({ error: `Ingresa el descuento en ${label}` })
        .int("Debe ser un número entero")
        .min(1, "Mínimo 1%")
        .max(99, "Máximo 99%");

const priceOverrideSchema = z.number({ error: "Precio inválido" }).min(0, "No puede ser negativo").nullable();

/** Precio especial de un curso; `null` en una moneda = usa el % sobre su precio normal. */
export const promotionOverrideSchema = z.object({
    courseId: z.string().min(1),
    bob: priceOverrideSchema,
    usd: priceOverrideSchema,
});

export type PromotionOverride = z.infer<typeof promotionOverrideSchema>;

const promotionFormBaseSchema = z.object({
    id: z.string().optional(),
    name: z.string().trim().min(1, "El nombre es obligatorio").max(100),
    badgeText: z.string().trim().max(40, "Máximo 40 caracteres"),
    /** Valor de `<input type="datetime-local">` (hora local del navegador). */
    startsAt: z.string().min(1, "La fecha de inicio es obligatoria"),
    endsAt: z.string().min(1, "La fecha de fin es obligatoria"),
    percentBob: percentSchema("Bs"),
    percentUsd: percentSchema("USD"),
    scope: z.enum(["all", "selected"]),
    showBanner: z.boolean(),
    /** Cursos marcados cuando el alcance es "selected". */
    selectedCourseIds: z.array(z.string()),
    overrides: z.array(promotionOverrideSchema),
});

export const promotionFormSchema = promotionFormBaseSchema
    .refine((values) => new Date(values.endsAt) > new Date(values.startsAt), {
        path: ["endsAt"],
        message: "El fin debe ser posterior al inicio",
    })
    .refine((values) => values.scope === "all" || values.selectedCourseIds.length > 0, {
        path: ["selectedCourseIds"],
        message: "Marca al menos un curso o aplica la promoción a todos",
    });

export type PromotionFormValues = z.input<typeof promotionFormSchema>;

/** Lo que viaja al servidor: fechas ya en ISO (convertidas en el navegador para respetar su zona horaria). */
export const promotionPayloadSchema = z.object({
    name: z.string().min(1),
    badgeText: z.string().optional(),
    startsAt: z.string().min(1),
    endsAt: z.string().min(1),
    appliesToAll: z.boolean(),
    showBanner: z.boolean(),
    rates: z.array(z.object({ currency: z.enum(["BOB", "USD"]), percentOff: z.number().int().min(1).max(99) })).min(1),
    courses: z.array(
        z.object({
            courseId: z.string().uuid(),
            currency: z.enum(["BOB", "USD"]).optional(),
            fixedAmount: z.number().min(0).optional(),
        }),
    ),
});

export const promotionUpdatePayloadSchema = promotionPayloadSchema.extend({ id: z.string().uuid() });

export const promotionStatusSchema = z.object({ id: z.string().uuid(), isActive: z.boolean() });

export type PromotionPayload = z.infer<typeof promotionPayloadSchema>;
