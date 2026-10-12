import { createFileRoute } from '@tanstack/react-router';
import { enrollmentsQueries } from '@/features/enrollments/queries/enrollments.queries';
import { toListFilters } from '#/shared/schemas/list-filters.schema';
import { useSuspenseQuery } from '@tanstack/react-query';
import { EnrollmentsTable } from '@/features/enrollments/components/enrollment-table';

export const Route = createFileRoute('/admin/enrollments/')({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(enrollmentsQueries.list(deps)),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(enrollmentsQueries.list(deps));

    return (
        <>
            <header className='py-6'>
                <div className="container">
                    <h1 className='text-3xl font-bold'>Inscripciones</h1>
                    <p className='text-muted-foreground'>
                        Aquí puedes gestionar las inscripciones de los estudiantes a los cursos.
                    </p>
                </div>
            </header>


            <section>
                <div className="container space-y-8">
                    <EnrollmentsTable enrollments={data.enrollments} meta={data.meta} isPending={false} />
                </div>
            </section>
        </>
    );
}
