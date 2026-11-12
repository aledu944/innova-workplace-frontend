import apiClient from "@/shared/lib/api-client";
import { createServerFn } from "@tanstack/react-start";
import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";
import type { GetPromotionsResponse } from "../types/promotion-response.interface";
import { PromotionMapper } from "../mappers/promotion.mapper";

export const getPromotions = createServerFn({ method: "GET" })
    .validator(listFiltersSchema)
    .handler(async ({ data: filters }) => {
        const { data } = await apiClient.get<GetPromotionsResponse>("/promotions", { params: filters });

        return {
            promotions: data.promotions.map(PromotionMapper.fromResponseToEntity),
            meta: data.meta,
        };
    });
