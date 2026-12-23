import { describe, expect, it } from "vitest";

import { enrollmentCreateSchema, paymentUpdateSchema, type PaymentFieldsValues } from "../schema";
import { PaymentMethod } from "../types/payment-methods.enum";
import { toPaymentPayload } from "./payment.mapper";

const values: PaymentFieldsValues = {
    paymentMethod: PaymentMethod.CASH,
    currency: "BOB",
    priceMode: "AUTO",
    promotionId: "p1",
    finalPrice: "35,50",
    priceNote: "  acuerdo ",
};

describe("toPaymentPayload", () => {
    it("solo envía lo que usa cada modo", () => {
        expect(toPaymentPayload(values)).toEqual({ paymentMethod: "CASH", currency: "BOB", priceMode: "AUTO" });
        expect(toPaymentPayload({ ...values, priceMode: "KEEP" })).toEqual({ paymentMethod: "CASH", currency: "BOB" });
        expect(toPaymentPayload({ ...values, priceMode: "MANUAL", promotionId: "" })).toMatchObject({
            finalPrice: 35.5,
            priceNote: "acuerdo",
            promotionId: undefined,
        });
    });

    it("exige monto válido en modo manual", () => {
        const base = { ...values, studentId: "s", courseId: "c", priceMode: "MANUAL" as const };
        expect(enrollmentCreateSchema.safeParse({ ...base, finalPrice: "" }).success).toBe(false);
        expect(enrollmentCreateSchema.safeParse({ ...base, finalPrice: "-5" }).success).toBe(false);
        expect(enrollmentCreateSchema.safeParse({ ...base, finalPrice: "0" }).success).toBe(true);
    });

    it("no deja cambiar de moneda sin definir el precio", () => {
        const result = paymentUpdateSchema.safeParse({
            ...values,
            priceMode: "KEEP",
            currency: "USD",
            currentCurrency: "BOB",
            enrollmentId: "3f2b1c9a-8d4e-4a6b-9c1d-2e3f4a5b6c7d",
        });
        expect(result.success).toBe(false);
    });
});
