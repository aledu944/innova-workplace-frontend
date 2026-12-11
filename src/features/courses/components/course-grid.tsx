import { Link } from "@tanstack/react-router";
import { BookOpenIcon, CalendarIcon, ClockIcon, ImageIcon, LibraryBigIcon, PencilIcon, PlayCircleIcon, PlusIcon, UsersIcon } from "lucide-react";

import type { Course } from "../entities/course.entity";

import { DataTableSearchInput } from "#/shared/components/data-table/data-table-search-input";
import { DataTableStatusFilter } from "#/shared/components/data-table/data-table-status-filter";
import { PaginationButtons } from "#/shared/components/data-table/pagination-buttons";
import { EmptyState } from "#/shared/components/empty-state";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate } from "#/shared/helpers";
import type { PaginationMeta } from "#/shared/types/pagination";

interface Props {
    courses: Course[];
    meta: PaginationMeta;
    /** courseId → número de inscritos. */
    enrollmentCounts: Record<string, number>;
    isFiltered: boolean;
}

const pluralizeEnrollments = (count: number) => `${count} ${count === 1 ? "inscrito" : "inscritos"}`;

export const CourseGrid = ({ courses, meta, enrollmentCounts, isFiltered }: Props) => (
    <Card className="gap-0 py-0">
        <CardContent className="space-y-5 p-4 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <DataTableSearchInput placeholder="Buscar curso por título" />
                <DataTableStatusFilter />
                <p className="text-sm text-muted-foreground sm:ml-auto">
                    {meta.total} {meta.total === 1 ? "curso" : "cursos"}
                    {isFiltered && " con los filtros actuales"}
                </p>
            </div>

            {courses.length ? (
                <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
                    {courses.map((course) => {
                        const enrollments = enrollmentCounts[course.id] ?? 0;

                        return (
                            <article
                                key={course.id}
                                className="group flex flex-col overflow-hidden rounded-xl border bg-background transition-colors hover:border-primary/50"
                            >
                                <Link
                                    to="/admin/courses/$slug"
                                    params={{ slug: course.slug }}
                                    search={DEFAULT_LIST_SEARCH}
                                    preload="intent"
                                    className="relative block aspect-video overflow-hidden bg-muted"
                                    tabIndex={-1}
                                    aria-hidden
                                >
                                    {course.coverImage ? (
                                        <img
                                            src={course.coverImage}
                                            alt=""
                                            loading="lazy"
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                            <ImageIcon className="size-10" />
                                        </div>
                                    )}
                                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                                        <Badge variant={course.isActive ? "success" : "neutral"} className="backdrop-blur">
                                            {course.isActive ? "Activo" : "Inactivo"}
                                        </Badge>
                                        <Badge variant={course.openRegistrations ? "info" : "warning"} className="backdrop-blur">
                                            {course.openRegistrations ? "Inscripciones abiertas" : "Inscripciones cerradas"}
                                        </Badge>
                                    </div>
                                </Link>

                                <div className="flex flex-1 flex-col gap-4 p-5">
                                    <div className="space-y-1.5">
                                        <h3 className="line-clamp-2 text-lg leading-tight font-semibold">
                                            <Link
                                                to="/admin/courses/$slug"
                                                params={{ slug: course.slug }}
                                                search={DEFAULT_LIST_SEARCH}
                                                preload="intent"
                                                className="hover:text-primary"
                                            >
                                                {course.title}
                                            </Link>
                                        </h3>
                                        <p className="line-clamp-2 text-sm text-muted-foreground">{course.summary}</p>
                                    </div>

                                    <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <CalendarIcon className="size-4 shrink-0" aria-hidden />
                                            <dt className="sr-only">Inicio</dt>
                                            <dd>{formatDate(course.startDate)}</dd>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <ClockIcon className="size-4 shrink-0" aria-hidden />
                                            <dt className="sr-only">Duración</dt>
                                            <dd className="truncate">{course.duration}</dd>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <BookOpenIcon className="size-4 shrink-0" aria-hidden />
                                            <dt className="sr-only">Lecciones</dt>
                                            <dd>{course.lessons} lecciones</dd>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <UsersIcon className="size-4 shrink-0 text-primary" aria-hidden />
                                            <dt className="sr-only">Inscritos</dt>
                                            <dd>
                                                <Link
                                                    to="/admin/enrollments"
                                                    search={{ ...DEFAULT_LIST_SEARCH, courseId: course.id }}
                                                    preload="intent"
                                                    className="font-medium text-foreground hover:text-primary hover:underline"
                                                >
                                                    {pluralizeEnrollments(enrollments)}
                                                </Link>
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t pt-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">Precio</p>
                                            <p className="font-semibold tabular-nums">
                                                {formatCurrency(course.priceBob, "BOB")}
                                                <span className="text-muted-foreground"> · {formatCurrency(course.priceUsd, "USD")}</span>
                                            </p>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button asChild variant="outline" size="sm">
                                                <Link to="/admin/courses/$slug/content" params={{ slug: course.slug }} search={DEFAULT_LIST_SEARCH} preload="intent">
                                                    <PlayCircleIcon className="size-4" />
                                                    Clases
                                                </Link>
                                            </Button>
                                            <Button asChild variant="ghost" size="sm" aria-label={`Editar ${course.title}`}>
                                                <Link to="/admin/courses/$slug/edit" params={{ slug: course.slug }} search={DEFAULT_LIST_SEARCH} preload="intent">
                                                    <PencilIcon className="size-4" />
                                                    Editar
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <div className="rounded-xl border">
                    <EmptyState
                        icon={LibraryBigIcon}
                        title={isFiltered ? "Ningún curso coincide" : "Todavía no hay cursos"}
                        description={isFiltered ? "Prueba con otro término o cambia el filtro de estado." : "Crea tu primer curso para empezar a recibir inscripciones."}
                        action={
                            !isFiltered && (
                                <Button asChild size="sm">
                                    <Link to="/admin/courses/new" search={DEFAULT_LIST_SEARCH}>
                                        <PlusIcon className="size-4" />
                                        Nuevo curso
                                    </Link>
                                </Button>
                            )
                        }
                    />
                </div>
            )}

            {meta.lastPage > 1 && (
                <div className="flex justify-end">
                    <PaginationButtons page={meta.page} totalPages={meta.lastPage} />
                </div>
            )}
        </CardContent>
    </Card>
);
