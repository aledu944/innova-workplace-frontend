import type { Table } from '@tanstack/react-table';
import { ColumnVisibility } from './column-visibility';
import type { DataTableFeatures } from './table-features';
import { DataTableSearchInput } from './data-table-search-input';
import { DataTableStatusFilter } from './data-table-status-filter';


interface Props<TData extends object> {
    table: Table<DataTableFeatures, TData>;
    searchPlaceholder?: string;
    showStatusFilter?: boolean;
}


export const DataTableFilters = <TData extends object>({ table, searchPlaceholder = 'Buscar recurso', showStatusFilter = true }: Props<TData>) => {
    return (
        <div className="flex items-center w-full gap-4 py-4 flex-wrap">

            <DataTableSearchInput placeholder={searchPlaceholder}/>
            {showStatusFilter && <DataTableStatusFilter/>}

            <div className="ml-auto flex items-center space-x-2">
                <ColumnVisibility table={table} />
            </div>
        </div>
    )
}
