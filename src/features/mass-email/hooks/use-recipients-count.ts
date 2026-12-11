import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useDebouncedValue } from "#/shared/hooks/use-debounced-value";

import { RecipientFiltersMapper } from "../mappers/recipient-filters.mapper";
import { massEmailQueries } from "../queries/mass-email.queries";
import { recipientFiltersFormSchema, type RecipientFiltersFormValues } from "../schemas/recipient-filters.schema";

/** Conteo y muestra de destinatarios; solo consulta cuando los filtros son válidos. */
export const useRecipientsCount = (filters: RecipientFiltersFormValues) => {
    const debounced = useDebouncedValue(filters, 350);

    const query = useMemo(() => {
        const parsed = recipientFiltersFormSchema.safeParse(debounced);
        return parsed.success ? RecipientFiltersMapper.fromFormValuesToQuery(parsed.data) : null;
    }, [debounced]);

    const { data, isFetching, error } = useQuery({
        ...massEmailQueries.recipientsCount(query ?? { audience: "ALL" }),
        enabled: query !== null,
        placeholderData: keepPreviousData,
    });

    return {
        /** Filtros ya convertidos al formato del backend (null si aún no son válidos). */
        query,
        total: query ? (data?.total ?? null) : null,
        sample: query ? (data?.sample ?? []) : [],
        isCounting: isFetching,
        error,
    };
};
