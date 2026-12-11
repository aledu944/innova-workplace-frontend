import { Link } from "@tanstack/react-router";
import { LogOutIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";

import Logo from "#/assets/images/logo.png";
import { useLogout } from "#/features/auth/hooks/use-logout";
import { cn } from "#/shared/lib/utils";
import { DEFAULT_LIST_SEARCH, SIDEBAR_MENU_OPTIONS, groupSidebarOptions } from "../constants";

interface Props {
    /** Solo íconos (escritorio). En el drawer móvil siempre va expandido. */
    collapsed?: boolean;
    onToggleCollapsed?: () => void;
    /** Se llama al elegir una opción (cierra el drawer móvil). */
    onNavigate?: () => void;
    className?: string;
}

const MENU_GROUPS = groupSidebarOptions(SIDEBAR_MENU_OPTIONS);

export const Sidebar = ({ collapsed = false, onToggleCollapsed, onNavigate, className }: Props) => {
    const { logout, isLoggingOut } = useLogout();

    return (
        <aside
            className={cn(
                "flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200",
                collapsed ? "w-18" : "w-64",
                className,
            )}
        >
            <div className={cn("flex h-16 shrink-0 items-center gap-2 px-4", collapsed && "justify-center px-0")}>
                <Link to="/admin/dashboard" search={DEFAULT_LIST_SEARCH} onClick={onNavigate} className="flex items-center gap-2" aria-label="Ir al dashboard">
                    <img src={Logo} alt="Innova Code" className={cn("h-8 w-auto object-contain", collapsed && "h-7")} />
                    {!collapsed && <span className="text-sm font-semibold tracking-tight">Workplace</span>}
                </Link>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Menú principal">
                {MENU_GROUPS.map(({ group, options }) => (
                    <div key={group} className="mb-4">
                        {collapsed ? (
                            <div className="mx-auto mb-2 h-px w-6 bg-sidebar-border" aria-hidden />
                        ) : (
                            <p className="mb-1 px-3 text-[11px] font-semibold tracking-wider text-sidebar-foreground/50 uppercase">{group}</p>
                        )}
                        <ul className="space-y-0.5">
                            {options.map((option) => (
                                <li key={option.path}>
                                    <Link
                                        to={option.path}
                                        search={DEFAULT_LIST_SEARCH}
                                        // Activo también con otra página o filtros, y en las subrutas.
                                        activeOptions={{ includeSearch: false }}
                                        onClick={onNavigate}
                                        title={collapsed ? option.label : undefined}
                                        className={cn(
                                            "flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                                            collapsed && "justify-center px-0",
                                        )}
                                        activeProps={{ className: "bg-primary/15 font-medium text-sidebar-foreground! hover:bg-primary/20" }}
                                    >
                                        <option.icon className="size-[18px] shrink-0" aria-hidden />
                                        <span className={cn(collapsed && "sr-only")}>{option.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="space-y-0.5 border-t border-sidebar-border p-3">
                {onToggleCollapsed && (
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        className={cn(
                            "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                            collapsed && "justify-center px-0",
                        )}
                        aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
                        title={collapsed ? "Expandir menú" : undefined}
                    >
                        {collapsed ? <PanelLeftOpenIcon className="size-[18px]" /> : <PanelLeftCloseIcon className="size-[18px]" />}
                        {!collapsed && "Contraer menú"}
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => logout({})}
                    disabled={isLoggingOut}
                    title={collapsed ? "Cerrar sesión" : undefined}
                    className={cn(
                        "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-sidebar-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive disabled:pointer-events-none disabled:opacity-50",
                        collapsed && "justify-center px-0",
                    )}
                >
                    <LogOutIcon className="size-[18px] shrink-0" aria-hidden />
                    <span className={cn(collapsed && "sr-only")}>{isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}</span>
                </button>
            </div>
        </aside>
    );
};
