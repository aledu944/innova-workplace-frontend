import { PageHeader } from "#/shared/components/page-header";
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { InstructorTable } from '#/features/instructors/components/instructor-table';
import { instructorsQueries } from '#/features/instructors/queries/instructors.queries';
import { toListFilters } from '#/shared/schemas/list-filters.schema';

export const Route = createFileRoute('/admin/instructors/')({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(instructorsQueries.list(deps)),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(instructorsQueries.list(deps));

    return (
        <>
            <PageHeader
                title="Profesores"
                description="Registra profesores, actualiza su perfil y desactívalos sin perder su historial."
                breadcrumbs={[{ label: "Académico" }, { label: "Profesores" }]}
            />

            <section>
                <div className="container">
                    <InstructorTable instructors={data.instructors} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
