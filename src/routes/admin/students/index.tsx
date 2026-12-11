import { PageHeader } from "#/shared/components/page-header";
import { StudentCardStats } from '#/features/students/components/student-card-stats';
import { StudentTable } from '#/features/students/components/student-table';
import { studentsQueries } from '#/features/students/queries/students.queries';
import { toListFilters } from '#/shared/schemas/list-filters.schema';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/admin/students/')({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) =>
        Promise.all([
            context.queryClient.ensureQueryData(studentsQueries.list(deps)),
            context.queryClient.ensureQueryData(studentsQueries.stats()),
        ]),
});

function RouteComponent() {

    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(studentsQueries.list(deps));

    return (
        <>
            <PageHeader
                title="Estudiantes"
                description="Estudiantes registrados en la plataforma, sus datos de contacto y sus cursos."
                breadcrumbs={[{ label: "Académico" }, { label: "Estudiantes" }]}
            />


            <section>
                <div className="container space-y-8">
                    <StudentCardStats/>
                    <StudentTable students={data.students} meta={data.meta} isPending={false} />
                </div>
            </section>
        </>
    );
}
