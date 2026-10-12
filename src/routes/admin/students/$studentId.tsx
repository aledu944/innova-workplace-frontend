import { ArrowLeftIcon } from 'lucide-react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { Link, createFileRoute } from '@tanstack/react-router';

import { StudentProfile } from '#/features/students/components/student-profile';
import { studentsQueries } from '#/features/students/queries/students.queries';
import { Button } from '#/shared/components/ui/button';
import { DEFAULT_LIST_SEARCH } from '#/shared/constants';

export const Route = createFileRoute('/admin/students/$studentId')({
    loader: ({ context, params }) => context.queryClient.ensureQueryData(studentsQueries.detail(params.studentId)),
    component: RouteComponent,
});

function RouteComponent() {
    const { studentId } = Route.useParams();
    const { data: { student } } = useSuspenseQuery(studentsQueries.detail(studentId));

    return (
        <>
            <header className="py-6">
                <div className="container flex flex-col gap-4">
                    <Button asChild variant="ghost" size="sm" className="w-fit">
                        <Link to="/admin/students" search={DEFAULT_LIST_SEARCH} preload="intent">
                            <ArrowLeftIcon className="size-4" />
                            Estudiantes
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold">Panel del estudiante</h1>
                        <p className="text-muted-foreground">Datos de contacto, cursos y certificados de {student.name}.</p>
                    </div>
                </div>
            </header>

            <section>
                <div className="container">
                    <StudentProfile student={student} />
                </div>
            </section>
        </>
    );
}
