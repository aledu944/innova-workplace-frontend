import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useDebouncedValue } from "#/shared/hooks/use-debounced-value";
import { studentsQueries } from "../queries/students.queries";

export const useStudentCombobox = () => {
    const [search, setSearch] = useState("");
    const [enabled, setEnabled] = useState(false);
    const debouncedSearch = useDebouncedValue(search.trim(), 300);

    const { data, isFetching, error } = useQuery({
        ...studentsQueries.list({ search: debouncedSearch || undefined, limit: 20 }),
        placeholderData: keepPreviousData,
        enabled,
        staleTime: 60_000,
    });

    return {
        students: data?.students ?? [],
        isLoading: isFetching && !data,
        error,
        setSearch,
        setEnabled,
    };
};
