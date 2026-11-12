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
            <header className='py-6'>
                <div className="container">
                    <h1 className='text-3xl font-bold'>Promociones</h1>
                    <p className='text-muted-foreground'>
                        Campañas con fechas y descuento distinto para Bolivia (Bs) y el exterior (USD). Se activan y se apagan a mano.
                    </p>
                </div>
            </header>

            <section>
                <div className="container">
                    <PromotionTable promotions={data.promotions} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
