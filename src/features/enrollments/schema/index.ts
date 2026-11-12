import z from "zod";
import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";
import { PaymentMethod } from "../types/payment-methods.enum";

export const enrollmentCreateSchema = z.object({
    studentId: z.string().min(1, { message: "Selecciona un estudiante" }),
    courseId: z.string().min(1, { message: "Selecciona un curso" }),
    paymentMethod: z.enum(PaymentMethod, { message: "Selecciona un método de pago" }),
    currency: z.enum(["BOB", "USD"], { message: "Selecciona una moneda" }),
});

export type EnrollmentCreateInput = z.infer<typeof enrollmentCreateSchema>;

export const enrollmentFiltersSchema = listFiltersSchema.extend({
    courseId: z.string().uuid().optional(),
    studentId: z.string().uuid().optional(),
});

export type EnrollmentFilters = z.input<typeof enrollmentFiltersSchema>;
