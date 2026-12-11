import { PageHeader } from "#/shared/components/page-header";
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';

import { UserTable } from '#/features/users/components/user-table';
import { usersQueries } from '#/features/users/queries/users.queries';
import { toListFilters } from '#/shared/schemas/list-filters.schema';

export const Route = createFileRoute('/admin/users/')({
    component: RouteComponent,
    loaderDeps: ({ search }) => toListFilters(search),
    loader: ({ context, deps }) => context.queryClient.ensureQueryData(usersQueries.list(deps)),
});

function RouteComponent() {
    const deps = Route.useLoaderDeps();
    const { data } = useSuspenseQuery(usersQueries.list(deps));

    return (
        <>
            <PageHeader
                title="Usuarios"
                description="Quién puede entrar al panel. Las contraseñas se guardan cifradas y nunca se muestran."
                breadcrumbs={[{ label: "Administración" }, { label: "Usuarios" }]}
            />

            <section>
                <div className="container">
                    <UserTable users={data.users} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
