import { Sidebar } from '#/shared/layouts/sidebar';
import { dataTableSearchSchema } from '#/shared/schemas/data-table-search.schema';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { sessionQueries } from '#/features/auth/queries/session.queries';


export const Route = createFileRoute('/admin')({
    // La sesión se cachea en Query: no hay RPC en cada navegación.
    beforeLoad: ({ context }) => context.queryClient.ensureQueryData(sessionQueries.current()),
    validateSearch: dataTableSearchSchema,
    component: RouteComponent,
});

function RouteComponent() {
    return (
        <>
            <div className='flex h-screen overflow-hidden'>
                <Sidebar />
                <main className='flex-1 overflow-y-auto pb-8'>
                    <Outlet />
                </main>
            </div>
        </>
    );
}
