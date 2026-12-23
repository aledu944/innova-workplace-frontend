import { HeadContent, Scripts, createRootRouteWithContext } from '@tanstack/react-router';
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools';
import { TanStackDevtools } from '@tanstack/react-devtools';

import appCss from '../styles.css?url';
import type { QueryClient } from '@tanstack/react-query';
import { Toaster } from '#/shared/components/ui/sonner';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient; }>()({
    head: () => ({
        meta: [
            {
                charSet: 'utf-8',
            },
            {
                name: 'viewport',
                content: 'width=device-width, initial-scale=1',
            },
            {
                title: 'Innova Code - Workplace',
            },
            { name: 'theme-color', content: '#6d3cf0' },
            { name: 'robots', content: 'noindex, nofollow' },
        ],
        links: [
            {
                rel: 'stylesheet',
                href: appCss,
            },
            { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
            { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
            { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
            { rel: 'manifest', href: '/manifest.json' },
        ],
    }),
    shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode; }) {
    return (
        <html lang="es">
            <head>
                <HeadContent />
            </head>
            <body className='dark'>
                {children}
                <Toaster theme="dark" position="top-right" richColors />
                <TanStackDevtools
                    config={{
                        position: 'bottom-right',
                    }}
                    plugins={[
                        {
                            name: 'Tanstack Router',
                            render: <TanStackRouterDevtoolsPanel />,
                        },
                    ]}
                />
                <Scripts />
            </body>
        </html>
    );
}
