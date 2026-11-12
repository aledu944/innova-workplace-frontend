import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { handleServerFunctionError } from "@/shared/helpers";
import { promotionStatusSchema } from "../schema";

/** Interruptor manual: activar o desactivar una promoción al instante. */
export const setPromotionStatus = createServerFn({ method: "POST" })
    .validator(promotionStatusSchema)
    .handler(async ({ data: { id, isActive } }) => {
        try {
            const { data } = await apiClient.patch<{ message: string }>(`/promotions/${id}/status`, { isActive });
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
