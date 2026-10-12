import { queryOptions } from "@tanstack/react-query";

import { getSession } from "../server/get-session";

export const sessionQueries = {
    all: ["session"] as const,
    current: () =>
        queryOptions({
            queryKey: sessionQueries.all,
            queryFn: () => getSession(),
            staleTime: 5 * 60_000,
            retry: false,
        }),
};
