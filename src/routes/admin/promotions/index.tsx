import { PageHeader } from "#/shared/components/page-header";
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { PromotionTable } from '#/features/promotions/components/promotion-table';
import { promotionsQueries } from '#/features/promotions/queries/promotions.queries';
import { toListFilters } from '#/shared/schemas/list-filters.schema';

export const Route = createFileRoute('/admin/promotions/')({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(promotionsQueries.list(deps)),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(promotionsQueries.list(deps));

    return (
        <>
            <PageHeader
                title="Promociones"
                description="Campañas con fechas y descuento distinto para Bolivia (Bs) y el exterior (USD). Se activan y se apagan a mano."
                breadcrumbs={[{ label: "Comercial" }, { label: "Promociones" }]}
            />

            <section>
                <div className="container">
                    <PromotionTable promotions={data.promotions} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
