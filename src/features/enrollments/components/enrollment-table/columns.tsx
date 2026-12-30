import { Link } from "@tanstack/react-router";

import type { DataTableColumnDef } from "#/shared/components/data-table/table-features";
import { Badge } from "#/shared/components/ui/badge";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate, formatPaymentMethod } from "#/shared/helpers";
import { getCertificateTypeLabel } from "../../constants/certificate-types";
import type { Enrollment } from "../../entities/enrollment.entity";
import { EnrollmentDropdownAcitons } from "./enrollment-dropdown-acitons";

export const columns: DataTableColumnDef<Enrollment>[] = [
    {
        id: "student",
        meta: { name: "Estudiante" },
        header: "Estudiante",
        cell: ({ row }) => {
            const { student } = row.original;
            return (
                <div className="flex min-w-0 flex-col">
                    <Link
                        to="/admin/students/$studentId"
                        params={{ studentId: student.id }}
                        search={DEFAULT_LIST_SEARCH}
                        preload="intent"
                        className="truncate font-medium hover:text-primary hover:underline"
                    >
                        {student.name} {student.lastName}
                    </Link>
                    <span className="truncate text-xs text-muted-foreground">{student.email}</span>
                </div>
            );
        },
    },
    {
        id: "course",
        meta: { name: "Curso" },
        header: "Curso",
        cell: ({ row }) => {
            const { course } = row.original;
            return (
                <Link
                    to="/admin/courses/$slug"
                    params={{ slug: course.slug }}
                    search={DEFAULT_LIST_SEARCH}
                    preload="intent"
                    title={course.title}
                    className="line-clamp-2 max-w-64 hover:text-primary hover:underline"
                >
                    {course.title}
                </Link>
            );
        },
    },
    {
        id: "payment",
        meta: { name: "Pago" },
        header: "Pago",
        cell: ({ row }) => {
            const enrollment = row.original;
            return (
                <div className="flex flex-col gap-1">
                    <span className="font-medium tabular-nums">{formatCurrency(enrollment.finalPrice, enrollment.currency)}</span>
                    <div className="flex flex-wrap gap-1">
                        <Badge variant="neutral">{formatPaymentMethod(enrollment.paymentMethod)}</Badge>
                        {enrollment.promotion && <Badge variant="info">{enrollment.promotion.name}</Badge>}
                        {enrollment.priceMode === "MANUAL" && (
                            <Badge variant="warning" title={enrollment.priceNote ?? undefined}>Monto manual</Badge>
                        )}
                    </div>
                </div>
            );
        },
    },
    {
        id: "certificate",
        meta: { name: "Certificado" },
        header: "Certificado",
        cell: ({ row }) =>
            row.original.certificate ? (
                <Badge variant={row.original.certificate.type === "APPROVAL" ? "success" : "info"}>
                    {getCertificateTypeLabel(row.original.certificate.type)}
                </Badge>
            ) : <Badge variant="warning">Pendiente</Badge>,
    },
    {
        id: "enrolledAt",
        meta: { name: "Fecha de inscripción" },
        header: "Inscripción",
        cell: ({ row }) => <span className="whitespace-nowrap">{formatDate(row.original.enrolledAt)}</span>,
    },
    {
        id: "actions",
        header: () => <span className="sr-only">Acciones</span>,
        enableHiding: false,
        cell: ({ row }) => <EnrollmentDropdownAcitons enrollment={row.original} />,
    },
];
