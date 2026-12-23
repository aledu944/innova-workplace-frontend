import { PageHeader } from "#/shared/components/page-header";
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { ClaimCodesCard } from '#/features/claim-codes/components/claim-codes-card';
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
            <PageHeader
                title="Dashboard"
                description="Cómo va la academia: estudiantes, inscripciones, ingresos y qué cursos se están pidiendo."
            />

            <section>
                <div className="container space-y-6">
                    <ClaimCodesCard />
                    <DashboardOverview data={data} />
                </div>
            </section>
        </>
    );
}
