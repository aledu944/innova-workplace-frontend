"use client";
import type { DataTableColumnDef } from "#/shared/components/data-table/table-features";

import type { Instructor } from "../../entities/instructor.entity";
import { EditInstructorDialog } from "../instructor-dialogs";

import { Badge } from "#/shared/components/ui/badge";
import { formatDate } from "#/shared/helpers";

export const columns: DataTableColumnDef<Instructor>[] = [
    {
        meta: { name: "Profesor" },
        header: "Profesor",
        cell: ({ row }) => {
            const instructor = row.original;
            return (
                <div className="flex items-center gap-3">
                    {instructor.photo ? (
                        <img src={instructor.photo} alt="" className="size-9 rounded-full object-cover" />
                    ) : (
                        <span
                            aria-hidden
                            className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary"
                        >
                            {instructor.name.charAt(0)}
                            {instructor.lastName.charAt(0)}
                        </span>
                    )}
                    <div className="flex flex-col">
                        <span className="font-medium">
                            {instructor.name} {instructor.lastName}
                        </span>
                        <span className="text-xs text-muted-foreground">{instructor.email}</span>
                    </div>
                </div>
            );
        },
    },
    {
        meta: { name: "Especialidad" },
        accessorKey: "specialty",
        header: "Especialidad",
        cell: ({ row }) => row.original.specialty || <span className="text-muted-foreground">Sin especificar</span>,
    },
    {
        meta: { name: "Estado" },
        accessorKey: "isActive",
        header: "Estado",
        cell: ({ row }) => (
            <Badge className={row.original.isActive ? "badge-success" : "badge-destructive"}>
                {row.original.isActive ? "Activo" : "Inactivo"}
            </Badge>
        ),
    },
    {
        meta: { name: "Registrado" },
        accessorKey: "createdAt",
        header: "Registrado",
        cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
        meta: { name: "Acciones" },
        id: "actions",
        header: "",
        cell: ({ row }) => <EditInstructorDialog instructor={row.original} />,
    },
];
