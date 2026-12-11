import apiClient from "#/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { handleServerFunctionError } from "#/shared/helpers";
import { promotionPayloadSchema } from "../schema";

export const createPromotion = createServerFn({ method: "POST" })
    .validator(promotionPayloadSchema)
    .handler(async ({ data: promotion }) => {
        try {
            const { data } = await apiClient.post<{ message: string }>("/promotions", promotion);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
