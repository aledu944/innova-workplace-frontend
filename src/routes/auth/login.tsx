import { LoginForm } from '#/features/auth/components/login-form';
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
        <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
            <div className="flex w-full max-w-sm flex-col gap-6">
                <a href="#" className="flex items-center gap-2 self-center font-medium">
                    Innova Code Workplace
                </a>
                <LoginForm />
            </div>
        </div>
    );
}
