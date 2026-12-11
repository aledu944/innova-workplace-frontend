import { PageHeader } from "#/shared/components/page-header";
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { StudentProfile } from '#/features/students/components/student-profile';
import { studentsQueries } from '#/features/students/queries/students.queries';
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
            <PageHeader
                title={`${student.name} ${student.lastName}`}
                description="Datos de contacto, cursos y certificados del estudiante."
                breadcrumbs={[{ label: "Estudiantes", link: { to: "/admin/students", search: DEFAULT_LIST_SEARCH } }, { label: `${student.name} ${student.lastName}` }]}
            />

            <section>
                <div className="container">
                    <StudentProfile student={student} />
                </div>
            </section>
        </>
    );
}
