import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";
import { handleServerFunctionError } from "#/shared/helpers";
import type { PriceQuote } from "../entities/price-quote.entity";
import { priceQuoteSchema } from "../schema";

export const getPriceQuote = createServerFn({ method: "GET" })
    .validator(priceQuoteSchema)
    .handler(async ({ data: params }) => {
        try {
            const { data } = await apiClient.get<PriceQuote>("/enrollments/quote", { params });
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
