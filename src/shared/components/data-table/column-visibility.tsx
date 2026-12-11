'use client'
import type { Table } from '@tanstack/react-table';
import type { DataTableFeatures } from './table-features';
import { Button } from '../ui/button'
import { HugeiconsIcon } from '@hugeicons/react';
import { LayoutThreeColumnIcon } from '@hugeicons/core-free-icons';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from '../ui/dropdown-menu';

interface Props<TData extends object> {
    table: Table<DataTableFeatures, TData>;
}

export const ColumnVisibility = <TData extends object>({ table }: Props<TData>) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon">
                    <HugeiconsIcon
                        icon={LayoutThreeColumnIcon}
                    />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                {table
                    .getAllColumns()
                    .filter((col) => col.getCanHide())
                    .map((col) => (
                        <DropdownMenuCheckboxItem
                            key={col.id}
                            className="capitalize"
                            checked={col.getIsVisible()}
                            onCheckedChange={(v) => col.toggleVisibility(!!v)}
                        >
                            {col.columnDef.meta?.name}
                        </DropdownMenuCheckboxItem>
                    ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
