import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";
import { listFiltersSchema } from "#/shared/schemas/list-filters.schema";

import { CampaignMapper } from "../mappers/campaign.mapper";
import type { GetCampaignsResponse } from "../types/campaigns-response.interface";

export const getCampaigns = createServerFn({ method: "GET" })
    .validator(listFiltersSchema)
    .handler(async ({ data: filters }) => {
        const { data } = await apiClient.get<GetCampaignsResponse>("/mass-email/campaigns", { params: filters });

        return {
            campaigns: data.campaigns.map(CampaignMapper.fromResponseToEntity),
            meta: data.meta,
        };
    });
