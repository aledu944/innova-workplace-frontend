"use client";
import type { DataTableColumnDef } from "#/shared/components/data-table/table-features";

import type { User } from "../../entities/user.entity";
import { EditUserDialog } from "../user-dialogs";

import { formatDate } from "#/shared/helpers";

export const columns: DataTableColumnDef<User>[] = [
    {
        meta: { name: "Usuario" },
        header: "Usuario",
        cell: ({ row }) => {
            const user = row.original;
            return (
                <div className="flex items-center gap-3">
                    <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                        {user.name.charAt(0)}
                        {user.lastName.charAt(0)}
                    </span>
                    <div className="flex flex-col">
                        <span className="font-medium">
                            {user.name} {user.lastName}
                        </span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                    </div>
                </div>
            );
        },
    },
    {
        meta: { name: "Creado" },
        accessorKey: "createdAt",
        header: "Creado",
        cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
        meta: { name: "Acciones" },
        id: "actions",
        header: "",
        cell: ({ row }) => <EditUserDialog user={row.original} />,
    },
];
