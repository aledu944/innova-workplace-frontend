import { useState, type ReactNode } from "react";
import { flexRender, useTable, type ColumnVisibilityState } from "@tanstack/react-table";
import { useRouterState } from "@tanstack/react-router";
import { SearchXIcon } from "lucide-react";

import type { PaginationMeta } from "#/shared/types/pagination";
import { cn } from "#/shared/lib/utils";
import { EmptyState } from "../empty-state";
import { Card, CardContent } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { DataTableFilters } from "./data-table-filters";
import { PaginationButtons } from "./pagination-buttons";
import { dataTableFeatures, type DataTableColumnDef } from "./table-features";

interface DataTableProps<TData extends object> {
    title: string;
    description?: string;
    data: TData[];
    columns: DataTableColumnDef<TData>[];
    meta?: PaginationMeta;
    isLoading?: boolean;
    /** Acciones principales (p. ej. "Nueva inscripción"). */
    actions?: ReactNode;
    /** Filtros propios de la entidad, junto al buscador. */
    filters?: ReactNode;
    searchPlaceholder?: string;
    showStatusFilter?: boolean;
    /** Hay búsqueda o filtros activos: el estado vacío lo dice y ofrece limpiarlos. */
    isFiltered?: boolean;
    onClearFilters?: () => void;
    /** Estado vacío cuando no hay ningún registro todavía. */
    empty?: { title: string; description?: string; action?: ReactNode };
}

const SKELETON_ROWS = 6;

export function DataTable<TData extends object>({
    title,
    description,
    data,
    columns,
    meta,
    isLoading,
    actions,
    filters,
    searchPlaceholder,
    showStatusFilter,
    isFiltered,
    onClearFilters,
    empty,
}: DataTableProps<TData>) {
    const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
    // Al cambiar de página o filtro el router mantiene la tabla anterior hasta tener datos: se atenúa.
    const isNavigating = useRouterState({ select: (state) => state.isLoading });

    const table = useTable({
        features: dataTableFeatures,
        data,
        columns,
        state: { columnVisibility },
        onColumnVisibilityChange: setColumnVisibility,
    });

    const visibleColumns = table.getVisibleLeafColumns().length || 1;
    const rows = table.getRowModel().rows;

    return (
        <Card className="gap-0 py-0">
            <CardContent className="space-y-4 p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5">
                        <h2 className="text-lg font-semibold">{title}</h2>
                        <p className="text-sm text-muted-foreground">
                            {description ??
                                (meta ? `${meta.total} ${meta.total === 1 ? "resultado" : "resultados"}${isFiltered ? " con los filtros actuales" : ""}` : null)}
                        </p>
                    </div>
                    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                </div>

                <DataTableFilters
                    table={table}
                    searchPlaceholder={searchPlaceholder}
                    showStatusFilter={showStatusFilter}
                    filters={filters}
                    onClearFilters={isFiltered ? onClearFilters : undefined}
                />

                <div
                    className={cn("overflow-hidden rounded-lg border transition-opacity", isNavigating && "opacity-60")}
                    aria-busy={isLoading || isNavigating}
                >
                    {/* En móvil cada fila es una ficha: etiqueta a la izquierda, valor a la derecha. */}
                    <Table className="max-md:block [&_tbody]:max-md:block">
                        <TableHeader className="bg-muted/60 max-md:sr-only">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id} className="h-11 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>

                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: SKELETON_ROWS }, (_, index) => (
                                    <TableRow key={index} className="hover:bg-transparent">
                                        {Array.from({ length: visibleColumns }, (_, cellIndex) => (
                                            <TableCell key={cellIndex} className="px-4 py-4">
                                                <Skeleton className="h-4 w-full max-w-40" />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : rows.length ? (
                                rows.map((row) => (
                                    <TableRow key={row.id} className="max-md:block max-md:py-2">
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell
                                                key={cell.id}
                                                data-label={cell.column.columnDef.meta?.name}
                                                className="px-4 py-3.5 max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:py-2 max-md:text-right max-md:whitespace-normal max-md:before:shrink-0 max-md:before:text-xs max-md:before:text-muted-foreground max-md:before:content-[attr(data-label)]"
                                            >
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={visibleColumns} className="p-0">
                                        {isFiltered ? (
                                            <EmptyState
                                                icon={SearchXIcon}
                                                title="Sin coincidencias"
                                                description="Ningún registro coincide con la búsqueda o los filtros actuales."
                                                action={
                                                    onClearFilters && (
                                                        <button type="button" onClick={onClearFilters} className="text-sm font-medium text-primary hover:underline">
                                                            Limpiar filtros
                                                        </button>
                                                    )
                                                }
                                            />
                                        ) : (
                                            <EmptyState
                                                title={empty?.title ?? "Todavía no hay registros"}
                                                description={empty?.description}
                                                action={empty?.action}
                                            />
                                        )}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {meta && meta.total > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-muted-foreground">
                            Página {meta.page} de {meta.lastPage} · {meta.total} en total
                        </p>
                        <PaginationButtons page={meta.page} totalPages={meta.lastPage} />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
