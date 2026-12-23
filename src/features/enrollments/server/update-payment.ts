import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import { toPaymentPayload } from "../mappers/payment.mapper";
import { paymentUpdateSchema } from "../schema";

export const updatePayment = createServerFn({ method: "POST" })
    .validator(paymentUpdateSchema)
    .handler(async ({ data: { enrollmentId, currentCurrency: _, ...values } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(
                `/enrollments/${enrollmentId}/payment`,
                toPaymentPayload(values),
            );
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
