import { queryOptions } from "@tanstack/react-query";

import { getClaimCodes } from "../server/get-claim-codes";

export const claimCodesQueries = {
    all: ["claim-codes"] as const,
    pending: () =>
        queryOptions({
            queryKey: [...claimCodesQueries.all, "pending"] as const,
            queryFn: () => getClaimCodes(),
            // Alguien puede estar esperando el código al otro lado.
            refetchInterval: 20_000,
        }),
};
