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
            <header className='py-6'>
                <div className="container">
                    <h1 className='text-3xl font-bold'>Usuarios</h1>
                    <p className='text-muted-foreground'>
                        Controla quién puede entrar al panel del workplace. Las contraseñas se guardan cifradas y nunca se muestran.
                    </p>
                </div>
            </header>

            <section>
                <div className="container">
                    <UserTable users={data.users} meta={data.meta} />
                </div>
            </section>
        </>
    );
}
