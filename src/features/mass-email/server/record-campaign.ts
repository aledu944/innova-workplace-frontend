import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { handleServerFunctionError } from "#/shared/helpers";
import apiClient from "#/shared/lib/api-client";

import { EMAIL_TEMPLATE_KEYS } from "../constants/email-templates";
import { recipientFiltersQuerySchema } from "../schemas/recipient-filters.schema";

export const recordCampaignSchema = z.object({
    subject: z.string().min(1).max(200),
    template: z.enum(EMAIL_TEMPLATE_KEYS),
    filters: recipientFiltersQuerySchema,
    totalRecipients: z.number().int().nonnegative(),
    sentCount: z.number().int().nonnegative(),
    failedCount: z.number().int().nonnegative(),
    dryRun: z.boolean(),
});

/** Guarda el envío en el historial (lo llama el panel al terminar todos los lotes). */
export const recordCampaign = createServerFn({ method: "POST" })
    .validator(recordCampaignSchema)
    .handler(async ({ data: campaign }) => {
        try {
            const { data } = await apiClient.post<{ id: string }>("/mass-email/campaigns", campaign);
            return { data, error: null };
        } catch (error) {
            return handleServerFunctionError(error);
        }
    });
