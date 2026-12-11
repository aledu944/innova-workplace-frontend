import { Outlet, createFileRoute } from "@tanstack/react-router";

import { sessionQueries } from "#/features/auth/queries/session.queries";
import { AdminLayout } from "#/shared/layouts/admin-layout";
import { dataTableSearchSchema } from "#/shared/schemas/data-table-search.schema";

export const Route = createFileRoute("/admin")({
    // La sesión se cachea en Query: no hay RPC en cada navegación.
    beforeLoad: ({ context }) => context.queryClient.ensureQueryData(sessionQueries.current()),
    validateSearch: dataTableSearchSchema,
    component: RouteComponent,
});

function RouteComponent() {
    return (
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    );
}
