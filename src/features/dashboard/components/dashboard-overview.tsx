import { Link } from "@tanstack/react-router";
import { AwardIcon, BookOpenIcon, GraduationCapIcon, UsersIcon } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";

import type { getDashboard } from "../server/get-dashboard";

import { Card, CardContent } from "@/shared/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/shared/components/ui/chart";
import { DEFAULT_LIST_SEARCH } from "@/shared/constants";
import { formatCurrency, formatDate, formatPaymentMethod } from "@/shared/helpers";

type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

const chartConfig = { total: { label: "Inscripciones", color: "var(--primary)" } } satisfies ChartConfig;

const monthLabel = (iso: string) =>
    new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: "UTC" }).format(new Date(iso)).replace(".", "");

const Kpi = ({ icon: Icon, label, value, hint }: { icon: typeof UsersIcon; label: string; value: number; hint: string }) => (
    <Card>
        <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
                <Icon className="size-5 text-primary" aria-hidden />
            </div>
            <p className="text-4xl font-bold tabular-nums">{value.toLocaleString("es-ES")}</p>
            <p className="text-sm text-muted-foreground">{hint}</p>
        </CardContent>
    </Card>
);

export const DashboardOverview = ({ data }: { data: Dashboard }) => {
    const { totals, revenue, enrollmentsByMonth, recentEnrollments, topCourses } = data;
    const chartData = enrollmentsByMonth.map((entry) => ({ ...entry, label: monthLabel(entry.month) }));
    const maxEnrollments = Math.max(...topCourses.map((course) => course.enrollments), 1);
    const lastIndex = chartData.length - 1;

    return (
        <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Kpi
                    icon={UsersIcon}
                    label="Estudiantes"
                    value={totals.students}
                    hint={totals.newStudents ? `+${totals.newStudents} en los últimos 30 días` : "Sin altas en los últimos 30 días"}
                />
                <Kpi icon={GraduationCapIcon} label="Inscripciones" value={totals.enrollments} hint="Acumuladas en todos los cursos" />
                <Kpi icon={BookOpenIcon} label="Cursos activos" value={totals.activeCourses} hint={`${totals.activeInstructors} profesores activos`} />
                <Kpi icon={AwardIcon} label="Certificados" value={totals.certificates} hint="Emitidos a estudiantes" />
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Card>
                    <CardContent className="space-y-4">
                        <div>
                            <h2 className="text-lg font-semibold">Inscripciones por mes</h2>
                            <p className="text-sm text-muted-foreground">Últimos seis meses; el mes en curso va resaltado.</p>
                        </div>
                        <ChartContainer config={chartConfig} className="h-64 w-full">
                            <BarChart data={chartData} margin={{ left: -16, right: 8 }}>
                                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                                <ChartTooltip content={<ChartTooltipContent hideLabel />} cursor={{ fillOpacity: 0.08 }} />
                                <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                                    {chartData.map((entry, index) => (
                                        <Cell key={entry.month} fill="var(--color-total)" fillOpacity={index === lastIndex ? 1 : 0.4} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardContent className="space-y-3">
                            <h2 className="text-lg font-semibold">Ingresos</h2>
                            {revenue.length ? (
                                <ul className="space-y-2">
                                    {revenue.map((entry) => (
                                        <li key={entry.currency} className="flex items-baseline justify-between gap-4">
                                            <span className="text-sm text-muted-foreground">{entry.currency}</span>
                                            <span className="text-2xl font-bold tabular-nums">{formatCurrency(entry.total, entry.currency)}</span>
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
                                        <p className="font-medium tabular-nums">{formatCurrency(enrollment.finalPrice, enrollment.course.currency)}</p>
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
