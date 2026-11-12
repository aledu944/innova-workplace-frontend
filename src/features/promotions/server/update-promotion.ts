import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { handleServerFunctionError } from "@/shared/helpers";
import { promotionUpdatePayloadSchema } from "../schema";

export const updatePromotion = createServerFn({ method: "POST" })
    .validator(promotionUpdatePayloadSchema)
    .handler(async ({ data: { id, ...promotion } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/promotions/${id}`, promotion);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
