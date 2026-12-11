import z from "zod";
import { dataTableSearchSchema } from "#/shared/schemas/data-table-search.schema";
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

/** Search params de /admin/enrollments: los de toda tabla más el filtro por curso y por estudiante. */
export const enrollmentSearchSchema = dataTableSearchSchema.extend({
    courseId: z.string().uuid().optional().catch(undefined),
    studentId: z.string().uuid().optional().catch(undefined),
});

export type EnrollmentSearch = z.infer<typeof enrollmentSearchSchema>;
