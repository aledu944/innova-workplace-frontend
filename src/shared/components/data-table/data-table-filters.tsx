import type { ReactNode } from "react";
import type { Table } from "@tanstack/react-table";
import { FilterXIcon } from "lucide-react";

import { Button } from "../ui/button";
import { ColumnVisibility } from "./column-visibility";
import { DataTableSearchInput } from "./data-table-search-input";
import { DataTableStatusFilter } from "./data-table-status-filter";
import type { DataTableFeatures } from "./table-features";

interface Props<TData extends object> {
    table: Table<DataTableFeatures, TData>;
    searchPlaceholder?: string;
    showStatusFilter?: boolean;
    filters?: ReactNode;
    onClearFilters?: () => void;
}

export const DataTableFilters = <TData extends object>({
    table,
    searchPlaceholder = "Buscar",
    showStatusFilter = true,
    filters,
    onClearFilters,
}: Props<TData>) => (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <DataTableSearchInput placeholder={searchPlaceholder} />
            {showStatusFilter && <DataTableStatusFilter />}
            {filters}
            {onClearFilters && (
                <Button variant="ghost" size="sm" onClick={onClearFilters} className="w-fit text-muted-foreground">
                    <FilterXIcon className="size-4" />
                    Limpiar filtros
                </Button>
            )}
        </div>
        <div className="flex justify-end">
            <ColumnVisibility table={table} />
        </div>
    </div>
);
