import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { massEmailQueries } from "../queries/mass-email.queries";

const PAGE_SIZE = 8;

/** Historial de envíos, paginado localmente (no vive en la URL). */
export const useCampaigns = () => {
    const [page, setPage] = useState(1);
    const { data, isLoading, error } = useQuery({
        ...massEmailQueries.campaignList({ page, limit: PAGE_SIZE }),
        placeholderData: keepPreviousData,
    });

    return {
        campaigns: data?.campaigns ?? [],
        meta: data?.meta ?? { page, lastPage: 1, total: 0 },
        isLoading,
        error,
        setPage,
    };
};
