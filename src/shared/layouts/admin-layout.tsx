import { useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { XIcon } from "lucide-react";

import { useSidebarCollapsed } from "#/shared/hooks/use-sidebar-collapsed";
import { cn } from "#/shared/lib/utils";
import { Sidebar } from "./sidebar";

/** Barra fina arriba mientras el router resuelve loaders (cambio de página, filtros...). */
const RouteProgress = () => {
    const isLoading = useRouterState({ select: (state) => state.isLoading });
    return (
        <div
            aria-hidden
            className={cn(
                "pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-primary transition-all duration-500",
                isLoading ? "scale-x-75 opacity-100" : "scale-x-100 opacity-0",
            )}
        />
    );
};

interface Props {
    children: ReactNode;
    badges?: Record<string, number>;
    user?: { name: string; email: string };
}

export const AdminLayout = ({ children, badges, user }: Props) => {
    const { collapsed, toggle } = useSidebarCollapsed();
    const [mobileOpen, setMobileOpen] = useState(false);
    const pathname = useRouterState({ select: (state) => state.location.pathname });

    // Cierra el drawer al navegar y con Escape.
    useEffect(() => setMobileOpen(false), [pathname]);
    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setMobileOpen(false);
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mobileOpen]);

    return (
        <div className="flex h-dvh overflow-hidden">
            <RouteProgress />

            <Sidebar collapsed={collapsed} onToggleCollapsed={toggle} badges={badges} user={user} className="hidden shrink-0 lg:flex" />

            {mobileOpen && (
                <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
                    <button
                        type="button"
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Cerrar menú"
                    />
                    <div className="relative h-full w-fit animate-in slide-in-from-left duration-200">
                        <Sidebar badges={badges} user={user} onNavigate={() => setMobileOpen(false)} />
                        <button
                            type="button"
                            onClick={() => setMobileOpen(false)}
                            className="absolute top-4 -right-12 flex size-9 items-center justify-center rounded-full bg-sidebar text-sidebar-foreground"
                            aria-label="Cerrar menú"
                        >
                            <XIcon className="size-4" />
                        </button>
                    </div>
                </div>
            )}

            <div className="relative flex min-w-0 flex-1 flex-col">
                <main className="flex-1 overflow-y-auto pt-2 pb-10">{children}</main>
            </div>
        </div>
    );
};
