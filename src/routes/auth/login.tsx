import Logo from '#/assets/images/logo.png';
import { LoginForm } from '#/features/auth/components/login-form';
import { Chevrons } from '#/shared/components/chevrons';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { z } from 'zod';
import { getSession } from '#/features/auth/server/get-session';

export const Route = createFileRoute('/auth/login')({
    validateSearch: z.object({ reason: z.literal('expired').optional().catch(undefined) }),
    beforeLoad: async () => {
        try {
            await getSession();
        } catch {
            return;
        }
        throw redirect({ to: '/admin/dashboard', search: { page: 1, limit: 10, search: '' } });
    },
    component: RouteComponent,
});

function RouteComponent() {
    const { reason } = Route.useSearch();

    useEffect(() => {
        if (reason !== 'expired') return;
        // Diferido: en la carga inicial el <Toaster> todavía no está escuchando.
        const timeout = setTimeout(() => toast.info('Tu sesión expiró, vuelve a iniciar sesión', { id: 'session-expired' }));
        return () => clearTimeout(timeout);
    }, [reason]);

    return (
        <div className="grid min-h-svh lg:grid-cols-[1.1fr_1fr]">
            <aside className="relative hidden flex-col justify-between overflow-hidden border-r bg-sidebar p-12 lg:flex">
                <Chevrons className="pointer-events-none absolute -right-24 top-1/2 h-[26rem] w-[39rem] -translate-y-1/2 text-primary/15" />
                <img src={Logo} alt="Innova Code" className="relative h-10 w-fit" />
                <div className="relative max-w-md space-y-3">
                    <h1 className="text-4xl font-bold leading-tight text-balance">Todo lo que pasa en la academia, en un solo lugar.</h1>
                    <p className="text-muted-foreground">Cursos, inscripciones, certificados y el blog de Innova Code.</p>
                </div>
                <p className="relative text-sm text-muted-foreground">Acceso solo para el equipo.</p>
            </aside>
            <main className="flex flex-col items-center justify-center gap-6 p-6 md:p-10">
                <img src={Logo} alt="Innova Code" className="h-9 w-auto lg:hidden" />
                <div className="w-full max-w-sm">
                    <LoginForm />
                </div>
            </main>
        </div>
    );
}
