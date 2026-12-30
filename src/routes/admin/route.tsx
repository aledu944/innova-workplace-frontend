import { useQuery } from "@tanstack/react-query";
import { Outlet, createFileRoute } from "@tanstack/react-router";

import { dashboardQueries } from "#/features/dashboard/queries/dashboard.queries";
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
    // Contadores del menú: salen del resumen del dashboard (misma caché).
    const { data } = useQuery(dashboardQueries.summary());
    const { data: session } = useQuery(sessionQueries.current());
    const badges = data && {
        "/admin/students": data.totals.students,
        "/admin/enrollments": data.totals.enrollments,
    };

    return (
        <AdminLayout badges={badges} user={session}>
            <Outlet />
        </AdminLayout>
    );
}
