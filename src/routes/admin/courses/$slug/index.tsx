import { ArrowLeftIcon, BookOpenIcon, CalendarIcon, ClockIcon, ImageIcon, PencilIcon, PlayCircleIcon, WalletIcon } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";

import { CourseEnrollments } from "#/features/courses/components/course-enrollments";
import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate } from "#/shared/helpers";

export const Route = createFileRoute("/admin/courses/$slug/")({
    loader: ({ context, params }) => context.queryClient.ensureQueryData(coursesQueries.detail(params.slug)),
    component: RouteComponent,
});

const Fact = ({ icon: Icon, label, value }: { icon: typeof ClockIcon; label: string; value: string }) => (
    <div className="flex items-center gap-3">
        <Icon className="size-4 shrink-0 text-primary" aria-hidden />
        <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
            <p className="text-sm font-medium">{value}</p>
        </div>
    </div>
);

function RouteComponent() {
    const { slug } = Route.useParams();
    const { data: { course } } = useSuspenseQuery(coursesQueries.detail(slug));

    return (
        <>
            <header className="py-6">
                <div className="container flex flex-col gap-4">
                    <Button asChild variant="ghost" size="sm" className="w-fit">
                        <Link to="/admin/courses" search={DEFAULT_LIST_SEARCH} preload="intent">
                            <ArrowLeftIcon className="size-4" />
                            Cursos
                        </Link>
                    </Button>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold">{course.title}</h1>
                            <p className="text-muted-foreground">Resumen del curso y estudiantes inscritos.</p>
                        </div>
                        <div className="flex gap-2">
                            <Button asChild variant="outline">
                                <Link to="/admin/courses/$slug/content" params={{ slug: course.slug }} search={DEFAULT_LIST_SEARCH} preload="intent">
                                    <PlayCircleIcon className="size-4" />
                                    Gestionar clases
                                </Link>
                            </Button>
                            <Button asChild>
                                <Link to="/admin/courses/$slug/edit" params={{ slug: course.slug }} search={DEFAULT_LIST_SEARCH} preload="intent">
                                    <PencilIcon className="size-4" />
                                    Editar curso
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            <section>
                <div className="container space-y-8">
                    <Card className="overflow-hidden py-0">
                        <CardContent className="grid gap-0 p-0 md:grid-cols-[320px_minmax(0,1fr)]">
                            <div className="aspect-video bg-muted md:aspect-auto">
                                {course.coverImage ? (
                                    <img src={course.coverImage} alt={`Portada de ${course.title}`} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="flex h-full min-h-40 w-full items-center justify-center text-muted-foreground">
                                        <ImageIcon className="size-10" aria-hidden />
                                    </div>
                                )}
                            </div>
                            <div className="space-y-5 p-6">
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant={course.isActive ? "success" : "destructive"}>{course.isActive ? "Activo" : "Inactivo"}</Badge>
                                    <Badge variant={course.openRegistrations ? "default" : "secondary"}>
                                        {course.openRegistrations ? "Inscripciones abiertas" : "Inscripciones cerradas"}
                                    </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">{course.summary}</p>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                    <Fact icon={WalletIcon} label="Precio" value={`${formatCurrency(course.priceBob, "BOB")} · ${formatCurrency(course.priceUsd, "USD")}`} />
                                    <Fact icon={CalendarIcon} label="Inicio" value={formatDate(course.startDate)} />
                                    <Fact icon={ClockIcon} label="Duración" value={course.duration} />
                                    <Fact icon={BookOpenIcon} label="Lecciones" value={String(course.lessons)} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <CourseEnrollments courseId={course.id} />
                </div>
            </section>
        </>
    );
}
