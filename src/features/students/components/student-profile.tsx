import { Link } from '@tanstack/react-router';
import { AwardIcon, BookOpenIcon, GlobeIcon, IdCardIcon, MailIcon, PhoneIcon, WalletIcon } from 'lucide-react';

import type { StudentDetail } from '../entities/student-detail.entity';
import { EditStudentDialog } from './edit-student-dialog';

import { Badge } from '@/shared/components/ui/badge';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table';
import { DEFAULT_LIST_SEARCH } from '@/shared/constants';
import { formatCurrency, formatDate, formatPaymentMethod } from '@/shared/helpers';

const LEVEL_LABELS: Record<string, string> = {
    BEGINNER: 'Principiante',
    INTERMEDIATE: 'Intermedio',
    ADVANCED: 'Avanzado',
};

const Detail = ({ icon: Icon, label, value }: { icon: typeof MailIcon; label: string; value?: string | null }) => (
    <div className="flex items-start gap-3">
        <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="truncate text-sm">{value || <span className="text-muted-foreground">Sin registrar</span>}</dd>
        </div>
    </div>
);

const Stat = ({ icon: Icon, label, value }: { icon: typeof MailIcon; label: string; value: string | number }) => (
    <Card>
        <CardContent className="flex items-center gap-4">
            <span className="flex size-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Icon className="size-5" aria-hidden />
            </span>
            <div>
                <p className="text-2xl font-bold leading-none">{value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{label}</p>
            </div>
        </CardContent>
    </Card>
);

export const StudentProfile = ({ student }: { student: StudentDetail }) => {
    const certificates = student.enrollments.filter((enrollment) => enrollment.certificateId).length;
    const totalPaid = student.enrollments.reduce((sum, enrollment) => sum + enrollment.finalPrice, 0);

    return (
        <div className="space-y-8">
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
                                    value={student.documentNumber ? `${student.documentType ?? ''} ${student.documentNumber}`.trim() : null}
                                />
                            </dl>
                        </div>
                    </div>
                    <EditStudentDialog student={student} />
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-3">
                <Stat icon={BookOpenIcon} label="Cursos inscritos" value={student.enrollments.length} />
                <Stat icon={AwardIcon} label="Certificados emitidos" value={certificates} />
                <Stat icon={WalletIcon} label="Total pagado" value={formatCurrency(totalPaid)} />
            </div>

            <Card>
                <CardContent>
                    <h3 className="mb-4 text-lg font-semibold">Cursos del estudiante</h3>
                    <div className="overflow-hidden rounded-md border">
                        <Table>
                            <TableHeader className="bg-muted">
                                <TableRow>
                                    <TableHead className="p-4">Curso</TableHead>
                                    <TableHead className="p-4">Nivel</TableHead>
                                    <TableHead className="p-4">Pago</TableHead>
                                    <TableHead className="p-4">Certificado</TableHead>
                                    <TableHead className="p-4">Inscripción</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {student.enrollments.length ? (
                                    student.enrollments.map((enrollment) => (
                                        <TableRow key={enrollment.id}>
                                            <TableCell className="py-4 font-medium">
                                                <Link
                                                    to="/admin/courses/$slug"
                                                    params={{ slug: enrollment.course.slug }}
                                                    search={DEFAULT_LIST_SEARCH}
                                                    className="hover:text-primary hover:underline"
                                                >
                                                    {enrollment.course.title}
                                                </Link>
                                            </TableCell>
                                            <TableCell>{LEVEL_LABELS[enrollment.course.level] ?? enrollment.course.level}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span>{formatCurrency(enrollment.finalPrice)}</span>
                                                    <span className="text-xs text-muted-foreground">{formatPaymentMethod(enrollment.paymentMethod)}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={enrollment.certificateId ? 'badge-success' : 'badge-destructive'}>
                                                    {enrollment.certificateId ? 'Generado' : 'No generado'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>{formatDate(enrollment.enrolledAt)}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                                            Aún no está inscrito en ningún curso. Crea una inscripción desde la sección Inscripciones.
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
