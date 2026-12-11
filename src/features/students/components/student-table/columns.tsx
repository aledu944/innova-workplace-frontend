"use client";
import type { DataTableColumnDef } from "#/shared/components/data-table/table-features";

import type { Student } from "../../entities/student.entity";
import { Link } from "@tanstack/react-router";
import { formatDate } from "#/shared/helpers";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";

export const columns: DataTableColumnDef<Student>[] = [
    {
        meta: {
            name: 'Nombre'
        },
        accessorKey: "name",
        header: 'Nombre',
        cell: ({ row }) => {
            const student = row.original;
            return (
                <div className="flex flex-col">
                    <Link
                        to="/admin/students/$studentId"
                        params={{ studentId: student.id }}
                        search={DEFAULT_LIST_SEARCH}
                        preload="intent"
                        className="font-medium hover:text-primary hover:underline"
                    >
                        {student.name} {student.lastName}
                    </Link>
                    <span className="text-xs text-muted-foreground">Ver panel del estudiante</span>
                </div>
            );
        }
    },
    {
        meta: {
            name: 'Contacto'
        },
        header: 'Contacto',
        cell: ({ row }) => {
            const student = row.original;
            return (
                <div className="flex flex-col">
                    <span>{student.email}</span>
                    <span className="text-muted-foreground">{student.phone}</span>
                </div>
            );
        }
    },
    {
        meta: {
            name: 'Nacionalidad'
        },
        accessorKey: "nationality",
        header: 'Nacionalidad',
        cell: ({ row }) => {
            const student = row.original;
            return (
                <div className="flex items-center gap-2 ">
                    <span className="text-lg">
                        {student.nationality === "Bolivia" ? "🇧🇴" : "🌎"}
                        </span>
                    <span>{student.nationality}</span>
                </div>
            );
        }
    },
    {
        meta: {
            name: 'F. de creación'
        },
        accessorKey: "enrolledAt",
        header: 'F. de creación',
        cell: ({ row }) => {
            const enrollment = row.original;
            return formatDate(new Date(enrollment.createdAt));
        }
    },
    {
        meta: {
            name: 'F. de actualización'
        },
        accessorKey: "updatedAt",
        header: 'F. de actualización',
        cell: ({ row }) => {
            const enrollment = row.original;
            return formatDate(new Date(enrollment.updatedAt));
        }
    }
    // {
    //     meta: {
    //         name: 'Acciones'
    //     },
    //     accessorKey: "actions",
    //     header: 'Acciones',
    //     cell: ({ row }) => {
    //         const student = row.original
    //         return <DropDownActions student={student} />
    //     }
    // }

];
