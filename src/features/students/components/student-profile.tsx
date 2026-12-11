import { Link } from "@tanstack/react-router";
import { ArrowRightIcon, AwardIcon, BookOpenIcon, GlobeIcon, IdCardIcon, MailIcon, PhoneIcon, WalletIcon } from "lucide-react";

import type { StudentDetail, StudentEnrollment } from "../entities/student-detail.entity";
import { EditStudentDialog } from "./edit-student-dialog";

import { EmptyState } from "#/shared/components/empty-state";
import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "#/shared/components/ui/table";
import { DEFAULT_LIST_SEARCH } from "#/shared/constants";
import { formatCurrency, formatDate, formatPaymentMethod } from "#/shared/helpers";

const LEVEL_LABELS: Record<string, string> = {
    BEGINNER: "Principiante",
    INTERMEDIATE: "Intermedio",
    ADVANCED: "Avanzado",
};

/** Suma lo pagado por moneda: Bs y USD no se pueden sumar entre sí. */
export const totalPaidByCurrency = (enrollments: Pick<StudentEnrollment, "finalPrice" | "currency">[]) =>
    enrollments.reduce<Partial<Record<StudentEnrollment["currency"], number>>>((totals, { finalPrice, currency }) => {
        totals[currency] = (totals[currency] ?? 0) + finalPrice;
        return totals;
    }, {});

const Detail = ({ icon: Icon, label, value }: { icon: typeof MailIcon; label: string; value?: string | null }) => (
    <div className="flex items-start gap-3">
        <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="truncate text-sm">{value || <span className="text-muted-foreground">Sin registrar</span>}</dd>
        </div>
    </div>
);

const Stat = ({ icon: Icon, label, children }: { icon: typeof MailIcon; label: string; children: React.ReactNode }) => (
    <Card>
        <CardContent className="flex items-center gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Icon className="size-5" aria-hidden />
            </span>
            <div className="min-w-0">
                <div className="text-2xl leading-none font-bold tabular-nums">{children}</div>
                <p className="mt-1 text-sm text-muted-foreground">{label}</p>
            </div>
        </CardContent>
    </Card>
);

export const StudentProfile = ({ student }: { student: StudentDetail }) => {
    const certificates = student.enrollments.filter((enrollment) => enrollment.certificateId).length;
    const totals = Object.entries(totalPaidByCurrency(student.enrollments));

    return (
        <div className="space-y-6">
            <Card>
                <CardContent className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex items-start gap-5">
                        <span
                            aria-hidden
                            className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary text-xl font-bold text-primary-foreground"
                        >
                            {student.name.charAt(0)}
                            {student.lastName.charAt(0)}
                        </span>
                        <div>
                            <h2 className="text-2xl font-bold">
                                {student.name} {student.lastName}
                            </h2>
                            <p className="text-sm text-muted-foreground">Estudiante desde {formatDate(new Date(student.createdAt))}</p>
                            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                                <Detail icon={MailIcon} label="Correo" value={student.email} />
                                <Detail icon={PhoneIcon} label="Teléfono" value={student.phone} />
                                <Detail icon={GlobeIcon} label="Nacionalidad" value={student.nationality} />
                                <Detail
                                    icon={IdCardIcon}
                                    label="Documento"
                                    value={student.documentNumber ? `${student.documentType ?? ""} ${student.documentNumber}`.trim() : null}
                                />
                            </dl>
                        </div>
                    </div>
                    <EditStudentDialog student={student} />
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
                <Stat icon={BookOpenIcon} label="Cursos inscritos">
                    {student.enrollments.length}
                </Stat>
                <Stat icon={AwardIcon} label="Certificados emitidos">
                    {certificates}
                </Stat>
                <Stat icon={WalletIcon} label="Total pagado">
                    {totals.length ? (
                        <span className="flex flex-col gap-1">
                            {totals.map(([currency, amount]) => (
                                <span key={currency}>{formatCurrency(amount ?? 0, currency)}</span>
                            ))}
                        </span>
                    ) : (
                        formatCurrency(0, "BOB")
                    )}
                </Stat>
            </div>

            <Card>
                <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-lg font-semibold">Cursos del estudiante</h3>
                        {student.enrollments.length > 0 && (
                            <Button asChild variant="ghost" size="sm">
                                <Link to="/admin/enrollments" search={{ ...DEFAULT_LIST_SEARCH, studentId: student.id }} preload="intent">
                                    Ver en Inscripciones
                                    <ArrowRightIcon className="size-4" />
                                </Link>
                            </Button>
                        )}
                    </div>
                    <div className="overflow-hidden rounded-lg border">
                        <Table>
                            <TableHeader className="bg-muted/60">
                                <TableRow className="hover:bg-transparent">
                                    <TableHead className="px-4">Curso</TableHead>
                                    <TableHead className="px-4">Nivel</TableHead>
                                    <TableHead className="px-4">Pago</TableHead>
                                    <TableHead className="px-4">Certificado</TableHead>
                                    <TableHead className="px-4">Inscripción</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {student.enrollments.length ? (
                                    student.enrollments.map((enrollment) => (
                                        <TableRow key={enrollment.id}>
                                            <TableCell className="px-4 py-3.5 font-medium">
                                                <Link
                                                    to="/admin/courses/$slug"
                                                    params={{ slug: enrollment.course.slug }}
                                                    search={DEFAULT_LIST_SEARCH}
                                                    preload="intent"
                                                    className="hover:text-primary hover:underline"
                                                >
                                                    {enrollment.course.title}
                                                </Link>
                                            </TableCell>
                                            <TableCell className="px-4">{LEVEL_LABELS[enrollment.course.level] ?? enrollment.course.level}</TableCell>
                                            <TableCell className="px-4">
                                                <div className="flex flex-col gap-1">
                                                    <span className="tabular-nums">{formatCurrency(enrollment.finalPrice, enrollment.currency)}</span>
                                                    <Badge variant="neutral">{formatPaymentMethod(enrollment.paymentMethod)}</Badge>
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-4">
                                                {enrollment.certificateId ? <Badge variant="success">Emitido</Badge> : <Badge variant="warning">Pendiente</Badge>}
                                            </TableCell>
                                            <TableCell className="px-4 whitespace-nowrap">{formatDate(enrollment.enrolledAt)}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell colSpan={5} className="p-0">
                                            <EmptyState
                                                icon={BookOpenIcon}
                                                title="Aún no está inscrito en ningún curso"
                                                description="Inscríbelo desde la sección Inscripciones."
                                                action={
                                                    <Button asChild size="sm" variant="outline">
                                                        <Link to="/admin/enrollments" search={DEFAULT_LIST_SEARCH}>
                                                            Ir a Inscripciones
                                                        </Link>
                                                    </Button>
                                                }
                                            />
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
