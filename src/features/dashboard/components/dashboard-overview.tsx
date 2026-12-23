import { Link } from "@tanstack/react-router";
import { AwardIcon, BookOpenIcon, GraduationCapIcon, UsersIcon } from "lucide-react";

import type { getDashboard } from "../server/get-dashboard";
import { KpiCard } from "./kpi-card";
import { MonthlyAreaChart } from "./monthly-area-chart";

import { Card, CardContent } from "#/shared/components/ui/card";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate, formatPaymentMethod } from "#/shared/helpers";

type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

export const DashboardOverview = ({ data }: { data: Dashboard }) => {
    const { totals, revenue, revenueByMonth, enrollmentsByMonth, studentsByMonth, certificatesByMonth, recentEnrollments, topCourses } = data;
    const maxEnrollments = Math.max(...topCourses.map((course) => course.enrollments), 1);

    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <KpiCard
                    icon={UsersIcon}
                    label="Estudiantes"
                    value={totals.students.toLocaleString("es-ES")}
                    hint={totals.newStudents ? `+${totals.newStudents} en los últimos 30 días` : "Sin altas en los últimos 30 días"}
                    trend={studentsByMonth}
                />
                <KpiCard icon={GraduationCapIcon} label="Inscripciones" value={totals.enrollments.toLocaleString("es-ES")} hint="En todos los cursos" trend={enrollmentsByMonth} />
                <KpiCard icon={BookOpenIcon} label="Cursos activos" value={totals.activeCourses.toLocaleString("es-ES")} hint={`${totals.activeInstructors} profesores activos`} />
                <KpiCard icon={AwardIcon} label="Certificados" value={totals.certificates.toLocaleString("es-ES")} hint="Emitidos a estudiantes" trend={certificatesByMonth} />
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card>
                    <CardContent className="flex flex-1 flex-col gap-4">
                        <div>
                            <h2 className="text-lg font-semibold">Inscripciones por mes</h2>
                            <p className="text-sm text-muted-foreground">Últimos doce meses.</p>
                        </div>
                        <MonthlyAreaChart data={enrollmentsByMonth} label="Inscripciones" className="min-h-72 flex-1" />
                    </CardContent>
                </Card>

                <div className="min-w-0 space-y-6">
                    <Card>
                        <CardContent className="space-y-3">
                            <h2 className="text-lg font-semibold">Ingresos</h2>
                            {revenue.length ? (
                                <ul className="space-y-5">
                                    {revenue.map((entry) => (
                                        <li key={entry.currency} className="space-y-2">
                                            <div className="flex items-baseline justify-between gap-4">
                                                <span className="text-sm text-muted-foreground">Total en {entry.currency}</span>
                                                <span className="font-display text-2xl font-bold tabular-nums">{formatCurrency(entry.total, entry.currency)}</span>
                                            </div>
                                            {/* Cada moneda en su gráfica: no comparten escala. */}
                                            <MonthlyAreaChart
                                                data={revenueByMonth.find((series) => series.currency === entry.currency)?.months ?? []}
                                                label={`Ingresos en ${entry.currency} por mes`}
                                                formatValue={(value) => formatCurrency(value, entry.currency)}
                                                className="h-28"
                                            />
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">Aún no hay pagos registrados.</p>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardContent className="space-y-4">
                            <h2 className="text-lg font-semibold">Cursos con más inscritos</h2>
                            {topCourses.length ? (
                                <ol className="space-y-4">
                                    {topCourses.map((course) => (
                                        <li key={course.id} className="space-y-1.5">
                                            <div className="flex items-baseline justify-between gap-3 text-sm">
                                                <Link
                                                    to="/admin/courses/$slug"
                                                    params={{ slug: course.slug }}
                                                    search={DEFAULT_LIST_SEARCH}
                                                    preload="intent"
                                                    className="truncate font-medium hover:text-primary hover:underline"
                                                >
                                                    {course.title}
                                                </Link>
                                                <span className="tabular-nums text-muted-foreground">{course.enrollments}</span>
                                            </div>
                                            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                                <div className="h-full rounded-full bg-primary" style={{ width: `${(course.enrollments / maxEnrollments) * 100}%` }} />
                                            </div>
                                        </li>
                                    ))}
                                </ol>
                            ) : (
                                <p className="text-sm text-muted-foreground">Cuando haya inscripciones verás aquí los cursos más pedidos.</p>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <Card>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Inscripciones recientes</h2>
                        <Link to="/admin/enrollments" search={DEFAULT_LIST_SEARCH} className="text-sm text-primary hover:underline">
                            Ver todas
                        </Link>
                    </div>
                    {recentEnrollments.length ? (
                        <ul className="divide-y">
                            {recentEnrollments.map((enrollment) => (
                                <li key={enrollment.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                                    <div className="min-w-0">
                                        <Link
                                            to="/admin/students/$studentId"
                                            params={{ studentId: enrollment.student.id }}
                                            search={DEFAULT_LIST_SEARCH}
                                            preload="intent"
                                            className="font-medium hover:text-primary hover:underline"
                                        >
                                            {enrollment.student.name} {enrollment.student.lastName}
                                        </Link>
                                        <p className="truncate text-sm text-muted-foreground">{enrollment.course.title}</p>
                                    </div>
                                    <div className="text-right text-sm">
                                        <p className="font-medium tabular-nums">{formatCurrency(enrollment.finalPrice, enrollment.currency)}</p>
                                        <p className="text-muted-foreground">
                                            {formatPaymentMethod(enrollment.paymentMethod)} · {formatDate(enrollment.enrolledAt)}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-muted-foreground">Todavía no hay inscripciones. Crea la primera desde la sección Inscripciones.</p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
