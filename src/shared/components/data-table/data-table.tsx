import { useState } from "react";
import { flexRender, useTable, type ColumnVisibilityState } from "@tanstack/react-table";

import { dataTableFeatures, type DataTableColumnDef } from "./table-features";

import { DataTableFilters } from "./data-table-filters";
import { Card, CardContent } from "../ui/card";
import { PaginationButtons } from "./pagination-buttons";
import type { PaginationMeta } from "#/shared/types/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";


interface DataTableProps<TData extends object> {
    title: string;
    data: TData[];
    isLoading?: boolean;
    globalFilterField?: string;
    columns: DataTableColumnDef<TData>[];
    meta?: PaginationMeta | undefined;
    actions: React.ReactNode;
    searchPlaceholder?: string;
    showStatusFilter?: boolean;
}

export function DataTable<TData extends object>({
    actions,
    title,
    columns,
    data,
    meta,
    isLoading,
    searchPlaceholder,
    showStatusFilter,
}: DataTableProps<TData>) {
    const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});

    const table = useTable({
        features: dataTableFeatures,
        data,
        columns,
        state: { columnVisibility },
        onColumnVisibilityChange: setColumnVisibility,
    });

    return (
        <Card>
            <CardContent>

                {title && <h2 className="text-lg mb-2">{title}</h2>}

                <div className="flex flex-row items-center gap-4">
                    <DataTableFilters
                        table={table}
                        searchPlaceholder={searchPlaceholder}
                        showStatusFilter={showStatusFilter}
                    />
                    {actions}
                </div>

                <div className="border rounded-md overflow-hidden">
                    <Table>
                        <TableHeader className="bg-muted">
                            {table.getHeaderGroups().map(headerGroup => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map(header => (
                                        <TableHead key={header.id} className="p-4">
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>

                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map(row => (
                                    <TableRow key={row.id}>
                                        {row.getVisibleCells().map(cell => (
                                            <TableCell className="py-4" key={cell.id}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow className="h-4">
                                    <TableCell colSpan={columns.length || 1} className="">
                                        {isLoading ? "Cargando..." : "No hay resultados."}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                    {
                        meta && (
                            <div className="flex items-center justify-between px-6 py-4">
                                <PaginationButtons page={meta.page} totalPages={meta.lastPage} />
                            </div>
                        )
                    }
                </div>
            </CardContent>
        </Card>
    );
}
