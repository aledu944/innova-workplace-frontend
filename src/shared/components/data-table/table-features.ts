import { columnVisibilityFeature, metaHelper, tableFeatures, type ColumnDef } from "@tanstack/react-table";

export interface DataTableColumnMeta {
    /** Nombre visible de la columna en el selector de columnas. */
    name?: string;
}

/**
 * Features de TanStack Table v9 que usan los listados del panel.
 * Paginación, búsqueda y filtros los resuelve el backend, así que solo se registra la visibilidad de columnas.
 */
export const dataTableFeatures = tableFeatures({
    columnVisibilityFeature,
    columnMeta: metaHelper<DataTableColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;

export type DataTableColumnDef<TData extends object> = ColumnDef<DataTableFeatures, TData, any>;
