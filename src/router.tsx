import { createRouter as createTanStackRouter, isNotFound, isRedirect } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { QueryClient } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'
import { RouteError } from '#/shared/components/route-error'

export function getRouter() {
    // Un QueryClient por request: evita compartir caché entre usuarios en SSR.
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60_000,
                gcTime: 5 * 60_000,
                refetchOnWindowFocus: false,
                // Un redirect (sesión vencida) no es un fallo: reintentarlo lo convertiría en error.
                retry: (failureCount, error) => !isRedirect(error) && !isNotFound(error) && failureCount < 1,
            },
        },
    })

    const router = createTanStackRouter({
        routeTree,
        context: { queryClient },
        scrollRestoration: true,
        defaultErrorComponent: RouteError,
        // Sin prefetch por defecto: solo los Link con preload="intent" precargan,
        // y únicamente tras mantener el mouse encima `defaultPreloadDelay` ms.
        defaultPreload: false,
        defaultPreloadDelay: 400,
        // TanStack Query es la autoridad de caché; el router siempre delega en él.
        defaultPreloadStaleTime: 0,
    })

    setupRouterSsrQueryIntegration({ router, queryClient })

    return router
}

declare module '@tanstack/react-router' {
    interface Register {
        router: ReturnType<typeof getRouter>
    }
}
