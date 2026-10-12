import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useDebouncedValue } from "#/shared/hooks/use-debounced-value";
import { instructorsQueries } from "../queries/instructors.queries";

// `hasSelection` consulta la lista para resolver el nombre del instructor ya seleccionado.
export const useInstructorCombobox = (hasSelection = false) => {
    const [search, setSearch] = useState("");
    const [enabled, setEnabled] = useState(false);
    const debouncedSearch = useDebouncedValue(search.trim(), 300);

    const { data, isFetching, error } = useQuery({
        ...instructorsQueries.list({ search: debouncedSearch || undefined, limit: 50, isActive: "true" }),
        placeholderData: keepPreviousData,
        enabled: enabled || hasSelection,
        staleTime: 60_000,
    });

    return {
        instructors: data?.instructors ?? [],
        isLoading: isFetching && !data,
        error,
        setSearch,
        setEnabled,
    };
};
