import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon, UsersIcon } from "lucide-react";

import { enrollmentsQueries } from "#/features/enrollments/queries/enrollments.queries";

import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupInput } from "#/shared/components/ui/input-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/shared/components/ui/table";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate, formatPaymentMethod } from "#/shared/helpers";
import { useDebouncedValue } from "#/shared/hooks/use-debounced-value";
import { EmptyState } from "#/shared/components/empty-state";

const PAGE_SIZE = 10;

interface Props {
    courseId: string;
}

/** Tabla de inscritos de un curso. Pagina y busca en estado local para no pisar los search params de la ruta. */
export const CourseEnrollments = ({ courseId }: Props) => {
    const [page, setPage] = useState(1);
    const [searchInput, setSearchInput] = useState("");
    const search = useDebouncedValue(searchInput.trim(), 300);

    const { data, isFetching } = useQuery({
        ...enrollmentsQueries.list({ courseId, page, limit: PAGE_SIZE, search: search || undefined }),
        placeholderData: keepPreviousData,
    });

    const enrollments = data?.enrollments ?? [];
    const meta = data?.meta;

    return (
        <Card>
            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-semibold">Estudiantes inscritos</h2>
                        <p className="text-sm text-muted-foreground">
                            {meta ? `${meta.total} ${meta.total === 1 ? "inscrito" : "inscritos"}` : "Cargando inscritos..."}
                        </p>
                    </div>
                    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <Button asChild variant="ghost" size="sm">
                            <Link to="/admin/enrollments" search={{ ...DEFAULT_LIST_SEARCH, courseId }} preload="intent">
                                Ver en Inscripciones
                                <ArrowRightIcon className="size-4" />
                            </Link>
                        </Button>
                        <InputGroup className="w-full sm:w-64">
                            <InputGroupAddon>
                                <SearchIcon className="size-4" aria-hidden />
                            </InputGroupAddon>
                            <InputGroupInput
                                value={searchInput}
                                onChange={(event) => {
                                    setSearchInput(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Buscar estudiante"
                                aria-label="Buscar estudiante inscrito"
                            />
                        </InputGroup>
                    </div>
                </div>

                <div className="overflow-hidden rounded-md border" aria-busy={isFetching}>
                    <Table>
                        <TableHeader className="bg-muted">
                            <TableRow>
                                <TableHead className="p-4">Estudiante</TableHead>
                                <TableHead className="p-4">Pago</TableHead>
                                <TableHead className="p-4">Certificado</TableHead>
                                <TableHead className="p-4">Inscripción</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {enrollments.length ? (
                                enrollments.map((enrollment) => (
                                    <TableRow key={enrollment.id}>
                                        <TableCell className="py-4">
                                            <div className="flex flex-col">
                                                <Link
                                                    to="/admin/students/$studentId"
                                                    params={{ studentId: enrollment.student.id }}
                                                    search={DEFAULT_LIST_SEARCH}
                                                    preload="intent"
                                                    className="font-medium hover:text-primary hover:underline"
                                                >
                                                    {enrollment.student.name} {enrollment.student.lastName}
                                                </Link>
                                                <span className="text-xs text-muted-foreground">{enrollment.student.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span>{formatCurrency(enrollment.finalPrice, enrollment.currency)}</span>
                                                <span className="text-xs text-muted-foreground">{formatPaymentMethod(enrollment.paymentMethod)}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            {enrollment.certificate ? <Badge variant="success">Emitido</Badge> : <Badge variant="warning">Pendiente</Badge>}
                                        </TableCell>
                                        <TableCell>{formatDate(enrollment.enrolledAt)}</TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="p-0">
                                        {isFetching && !data ? (
                                            <p className="py-10 text-center text-sm text-muted-foreground">Cargando inscritos...</p>
                                        ) : (
                                            <EmptyState
                                                icon={UsersIcon}
                                                title={search ? `Ningún inscrito coincide con "${search}"` : "Este curso aún no tiene inscritos"}
                                                description={search ? undefined : "Inscribe estudiantes desde la sección Inscripciones."}
                                            />
                                        )}
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>

                    {meta && meta.lastPage > 1 && (
                        <div className="flex items-center justify-between border-t px-4 py-3">
                            <span className="text-sm text-muted-foreground">
                                Página {meta.page} de {meta.lastPage}
                            </span>
                            <div className="flex gap-2">
                                <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>
                                    <ChevronLeftIcon className="size-4" />
                                    Anterior
                                </Button>
                                <Button size="sm" variant="outline" disabled={page >= meta.lastPage} onClick={() => setPage((current) => current + 1)}>
                                    Siguiente
                                    <ChevronRightIcon className="size-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
