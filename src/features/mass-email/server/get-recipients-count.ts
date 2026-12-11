import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";

import { RecipientMapper } from "../mappers/recipient.mapper";
import { recipientFiltersQuerySchema } from "../schemas/recipient-filters.schema";
import type { RecipientsCountResponse } from "../types/recipients-response.interface";

export const getRecipientsCount = createServerFn({ method: "GET" })
    .validator(recipientFiltersQuerySchema)
    .handler(async ({ data: filters }) => {
        const { data } = await apiClient.get<RecipientsCountResponse>("/mass-email/recipients/count", {
            params: filters,
            // `courseIds=a&courseIds=b` (sin corchetes), como lo espera el backend.
            paramsSerializer: { indexes: null },
        });

        return {
            total: data.total,
            sample: data.sample.map(RecipientMapper.fromResponseToEntity),
        };
    });
