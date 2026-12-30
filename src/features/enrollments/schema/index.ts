import z from "zod";
import { dataTableSearchSchema } from "#/shared/schemas/data-table-search.schema";
import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";
import { PaymentMethod } from "../types/payment-methods.enum";

/** `KEEP` solo existe al editar: deja el precio registrado como está. */
export const PRICE_CHOICES = ["KEEP", "AUTO", "PROMOTION", "MANUAL"] as const;
export type PriceChoice = (typeof PRICE_CHOICES)[number];

const paymentShape = {
    paymentMethod: z.enum(PaymentMethod, { message: "Selecciona un método de pago" }),
    currency: z.enum(["BOB", "USD"], { message: "Selecciona una moneda" }),
    priceMode: z.enum(PRICE_CHOICES),
    promotionId: z.string(),
    finalPrice: z.string().trim(),
    priceNote: z.string().max(200, { message: "Máximo 200 caracteres" }),
};

const paymentFieldsSchema = z.object(paymentShape);
export type PaymentFieldsValues = z.infer<typeof paymentFieldsSchema>;

const checkPrice = ({ priceMode, promotionId, finalPrice }: PaymentFieldsValues, context: z.RefinementCtx) => {
    if (priceMode === "PROMOTION" && !promotionId) {
        context.addIssue({ code: "custom", path: ["promotionId"], message: "Elige la promoción" });
    }
    if (priceMode === "MANUAL" && !/^\d+([.,]\d{1,2})?$/.test(finalPrice)) {
        context.addIssue({ code: "custom", path: ["finalPrice"], message: "Escribe el monto pagado, por ejemplo 250 o 35.50" });
    }
};

export const enrollmentCreateSchema = z
    .object({
        studentId: z.string().min(1, { message: "Selecciona un estudiante" }),
        courseId: z.string().min(1, { message: "Selecciona un curso" }),
        ...paymentShape,
    })
    .superRefine(checkPrice);

export type EnrollmentCreateInput = z.infer<typeof enrollmentCreateSchema>;

export const paymentUpdateSchema = z
    .object({ enrollmentId: z.uuid(), currentCurrency: z.enum(["BOB", "USD"]), ...paymentShape })
    .superRefine((values, context) => {
        checkPrice(values, context);
        if (values.priceMode === "KEEP" && values.currency !== values.currentCurrency) {
            context.addIssue({ code: "custom", path: ["priceMode"], message: "Al cambiar de moneda indica cómo quedó el precio" });
        }
    });

export type PaymentUpdateInput = z.infer<typeof paymentUpdateSchema>;

export const priceQuoteSchema = z.object({
    courseId: z.uuid(),
    currency: z.enum(["BOB", "USD"]),
    enrollmentId: z.uuid().optional(),
});

export type PriceQuoteInput = z.infer<typeof priceQuoteSchema>;

export const enrollmentFiltersSchema = listFiltersSchema.extend({
    courseId: z.string().uuid().optional(),
    studentId: z.string().uuid().optional(),
});

export type EnrollmentFilters = z.input<typeof enrollmentFiltersSchema>;

/** Search params de /admin/enrollments: los de toda tabla más el filtro por curso y por estudiante. */
export const enrollmentSearchSchema = dataTableSearchSchema.extend({
    courseId: z.string().uuid().optional().catch(undefined),
    studentId: z.string().uuid().optional().catch(undefined),
});

export type EnrollmentSearch = z.infer<typeof enrollmentSearchSchema>;

export const certificateFormSchema = z.object({
    type: z.enum(["APPROVAL", "PARTICIPATION"], { error: "Elige el tipo de certificado" }),
    instructorId: z.uuid("Docente inválido").nullable(),
});
export const certificateCreateSchema = certificateFormSchema.extend({ enrollmentId: z.uuid("Inscripción inválida") });
export const certificateUpdateSchema = certificateFormSchema.extend({ certificateId: z.uuid("Certificado inválido") });

export type CertificateFormValues = z.output<typeof certificateFormSchema>;
