import { queryOptions } from "@tanstack/react-query";

import type { ListFilters } from "#/shared/schemas/list-filters.schema";

import type { RecipientFiltersQuery } from "../schemas/recipient-filters.schema";
import { getCampaigns } from "../server/get-campaigns";
import { getMassEmailSettings } from "../server/get-mass-email-settings";
import { getRecipientsCount } from "../server/get-recipients-count";

export const massEmailQueries = {
    all: ["mass-email"] as const,
    settings: () =>
        queryOptions({
            queryKey: [...massEmailQueries.all, "settings"] as const,
            queryFn: () => getMassEmailSettings(),
            staleTime: Infinity,
        }),
    recipientsCount: (filters: RecipientFiltersQuery) =>
        queryOptions({
            queryKey: [...massEmailQueries.all, "recipients-count", filters] as const,
            queryFn: () => getRecipientsCount({ data: filters }),
            staleTime: 30_000,
        }),
    campaigns: () => [...massEmailQueries.all, "campaigns"] as const,
    campaignList: (filters: ListFilters) =>
        queryOptions({
            queryKey: [...massEmailQueries.campaigns(), filters] as const,
            queryFn: () => getCampaigns({ data: filters }),
        }),
};
