import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { DashboardOverview } from '#/features/dashboard/components/dashboard-overview';
import { dashboardQueries } from '#/features/dashboard/queries/dashboard.queries';

export const Route = createFileRoute('/admin/dashboard/')({
    loader: ({ context }) => context.queryClient.ensureQueryData({ ...dashboardQueries.summary(), revalidateIfStale: true }),
    component: RouteComponent,
});

function RouteComponent() {
    const { data } = useSuspenseQuery(dashboardQueries.summary());

    return (
        <>
            <header className="py-6">
                <div className="container">
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-muted-foreground">
                        Cómo va la academia: estudiantes, inscripciones, ingresos y qué cursos se están pidiendo.
                    </p>
                </div>
            </header>

            <section>
                <div className="container">
                    <DashboardOverview data={data} />
                </div>
            </section>
        </>
    );
}
