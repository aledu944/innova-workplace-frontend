import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { QueryClient } from '@tanstack/react-query'
import { routeTree } from './routeTree.gen'

export function getRouter() {
    // Un QueryClient por request: evita compartir caché entre usuarios en SSR.
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60_000,
                gcTime: 5 * 60_000,
                refetchOnWindowFocus: false,
                retry: 1,
            },
        },
    })

    const router = createTanStackRouter({
        routeTree,
        context: { queryClient },
        scrollRestoration: true,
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
