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
            <header className='py-6'>
                <div className="container">
                    <h1 className='text-3xl font-bold'>Profesores</h1>
                    <p className='text-muted-foreground'>
                        Gestiona quién dicta tus cursos: registra profesores, actualiza su perfil y desactívalos sin perder su historial.
                    </p>
                </div>
            </header>

            <section>
                <div className="container">
                    <InstructorTable instructors={data.instructors} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
