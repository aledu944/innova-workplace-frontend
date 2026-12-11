import { BookOpenIcon, CalendarIcon, ClockIcon, ImageIcon, PencilIcon, PlayCircleIcon, UsersIcon, WalletIcon } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";

import { CourseEnrollments } from "#/features/courses/components/course-enrollments";
import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { enrollmentsQueries } from "#/features/enrollments/queries/enrollments.queries";
import { PageHeader } from "#/shared/components/page-header";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate } from "#/shared/helpers";

export const Route = createFileRoute("/admin/courses/$slug/")({
    loader: ({ context, params }) =>
        Promise.all([
            context.queryClient.ensureQueryData(coursesQueries.detail(params.slug)),
            context.queryClient.ensureQueryData(enrollmentsQueries.countsByCourse()),
        ]),
    component: RouteComponent,
});

const Fact = ({ icon: Icon, label, value }: { icon: typeof ClockIcon; label: string; value: React.ReactNode }) => (
    <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="truncate text-sm font-medium">{value}</dd>
        </div>
    </div>
);

function RouteComponent() {
    const { slug } = Route.useParams();
    const {
        data: { course },
    } = useSuspenseQuery(coursesQueries.detail(slug));
    const { data: enrollmentCounts } = useSuspenseQuery(enrollmentsQueries.countsByCourse());
    const enrollments = enrollmentCounts[course.id] ?? 0;

    return (
        <>
            <PageHeader
                title={course.title}
                breadcrumbs={[{ label: "Cursos", link: { to: "/admin/courses", search: DEFAULT_LIST_SEARCH } }, { label: course.title }]}
                actions={
                    <>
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
                    </>
                }
            />

            <section>
                <div className="container space-y-6">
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
                                    <Badge variant={course.isActive ? "success" : "neutral"}>{course.isActive ? "Activo" : "Inactivo"}</Badge>
                                    <Badge variant={course.openRegistrations ? "info" : "warning"}>
                                        {course.openRegistrations ? "Inscripciones abiertas" : "Inscripciones cerradas"}
                                    </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">{course.summary}</p>
                                <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    <Fact
                                        icon={UsersIcon}
                                        label="Inscritos"
                                        value={
                                            <Link
                                                to="/admin/enrollments"
                                                search={{ ...DEFAULT_LIST_SEARCH, courseId: course.id }}
                                                preload="intent"
                                                className="hover:text-primary hover:underline"
                                            >
                                                {enrollments} {enrollments === 1 ? "estudiante" : "estudiantes"}
                                            </Link>
                                        }
                                    />
                                    <Fact icon={WalletIcon} label="Precio" value={`${formatCurrency(course.priceBob, "BOB")} · ${formatCurrency(course.priceUsd, "USD")}`} />
                                    <Fact icon={CalendarIcon} label="Inicio" value={formatDate(course.startDate)} />
                                    <Fact icon={ClockIcon} label="Duración" value={course.duration} />
                                    <Fact icon={BookOpenIcon} label="Lecciones" value={String(course.lessons)} />
                                </dl>
                            </div>
                        </CardContent>
                    </Card>

                    <CourseEnrollments courseId={course.id} />
                </div>
            </section>
        </>
    );
}
