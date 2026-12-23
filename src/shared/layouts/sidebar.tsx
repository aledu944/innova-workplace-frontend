import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDownIcon, LogOutIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";

import Logo from "#/assets/images/logo.png";
import { useLogout } from "#/features/auth/hooks/use-logout";
import { cn } from "#/shared/lib/utils";
import { Chevrons } from "../components/chevrons";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";
import { DEFAULT_LIST_SEARCH, SIDEBAR_MENU_OPTIONS, groupSidebarOptions, type SidebarMenuOption } from "../constants";

interface Props {
    /** Solo íconos (escritorio). En el drawer móvil siempre va expandido. */
    collapsed?: boolean;
    onToggleCollapsed?: () => void;
    /** Se llama al elegir una opción (cierra el drawer móvil). */
    onNavigate?: () => void;
    /** Contador junto a una opción, indexado por su ruta. */
    badges?: Record<string, number>;
    className?: string;
}

const MENU_GROUPS = groupSidebarOptions(SIDEBAR_MENU_OPTIONS);

const FOOTER_BUTTON =
    "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-sidebar-foreground/60 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:pointer-events-none disabled:opacity-50";

interface NavLinkProps {
    option: SidebarMenuOption;
    badge?: number;
    onNavigate?: () => void;
}

const NavLink = ({ option, badge, onNavigate }: NavLinkProps) => (
    <Link
        to={option.path}
        search={DEFAULT_LIST_SEARCH}
        // Activo también con otra página o filtros, y en las subrutas.
        activeOptions={{ includeSearch: false }}
        onClick={onNavigate}
        className="group/link flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-sidebar-foreground/70 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        activeProps={{ className: "bg-primary/15 font-semibold text-sidebar-foreground! hover:bg-primary/20" }}
    >
        <option.icon className="size-[18px] shrink-0 group-aria-[current=page]/link:text-primary-bright" aria-hidden />
        <span className="flex-1 truncate">{option.label}</span>
        {badge ? <span className="rounded-full bg-sidebar-accent px-2 py-0.5 text-[11px] tabular-nums text-muted-foreground">{badge}</span> : null}
        {!badge && <Chevrons className="hidden h-2.5 w-4 text-primary-bright group-aria-[current=page]/link:block" />}
    </Link>
);

export const Sidebar = ({ collapsed = false, onToggleCollapsed, onNavigate, badges, className }: Props) => {
    const { logout, isLoggingOut } = useLogout();
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    const [closed, setClosed] = useState<string[]>([]);

    const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
    const toggleGroup = (group: string) =>
        setClosed((current) => (current.includes(group) ? current.filter((name) => name !== group) : [...current, group]));

    return (
        <aside
            className={cn(
                "flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200",
                collapsed ? "w-18" : "w-64",
                className,
            )}
        >
            <div className={cn("flex h-16 shrink-0 items-center px-4", collapsed && "justify-center px-0")}>
                <Link to="/admin/dashboard" search={DEFAULT_LIST_SEARCH} onClick={onNavigate} className="flex items-center gap-2.5" aria-label="Ir al dashboard">
                    <img src={Logo} alt="Innova Code" className={cn("h-8 w-auto object-contain", collapsed && "h-7")} />
                    {!collapsed && <span className="font-display text-base font-semibold">Workplace</span>}
                </Link>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label="Menú principal">
                {collapsed ? (
                    // Riel: un ícono por sección y sus opciones en un panel flotante.
                    <ul className="space-y-1">
                        {MENU_GROUPS.map(({ group, options }) => {
                            const current = options.find((option) => isActive(option.path));
                            const Icon = (current ?? options[0]).icon;
                            return (
                                <li key={group}>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            className={cn(
                                                "flex h-11 w-full items-center justify-center rounded-lg text-sidebar-foreground/70 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                                                current && "bg-primary/15 text-primary-bright",
                                            )}
                                            aria-label={group}
                                            title={group}
                                        >
                                            <Icon className="size-[18px]" aria-hidden />
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent side="right" align="start" sideOffset={14} className="min-w-52">
                                            <DropdownMenuLabel className="text-xs text-muted-foreground">{group}</DropdownMenuLabel>
                                            {options.map((option) => (
                                                <DropdownMenuItem key={option.path} asChild className={cn(isActive(option.path) && "bg-primary/15")}>
                                                    <Link to={option.path} search={DEFAULT_LIST_SEARCH}>
                                                        <option.icon className="size-4" aria-hidden />
                                                        {option.label}
                                                    </Link>
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </li>
                            );
                        })}
                    </ul>
                ) : (
                    MENU_GROUPS.map(({ group, options }) => {
                        const isOpen = !closed.includes(group);
                        return (
                            <div key={group} className="mb-3">
                                <button
                                    type="button"
                                    onClick={() => toggleGroup(group)}
                                    aria-expanded={isOpen}
                                    className="flex h-8 w-full items-center justify-between rounded-md px-3 text-xs font-medium text-sidebar-foreground/45 transition-colors outline-none hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                                >
                                    {group}
                                    <ChevronDownIcon className={cn("size-3.5 transition-transform", !isOpen && "-rotate-90")} aria-hidden />
                                </button>
                                {isOpen && (
                                    <ul className="ml-3 space-y-0.5 border-l border-sidebar-border pl-2">
                                        {options.map((option) => (
                                            <li key={option.path}>
                                                <NavLink option={option} badge={badges?.[option.path]} onNavigate={onNavigate} />
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        );
                    })
                )}
            </nav>

            <div className="space-y-0.5 border-t border-sidebar-border p-3">
                {onToggleCollapsed && (
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        className={cn(FOOTER_BUTTON, "hover:bg-sidebar-accent hover:text-sidebar-foreground", collapsed && "justify-center px-0")}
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
                    className={cn(FOOTER_BUTTON, "hover:bg-destructive/10 hover:text-destructive", collapsed && "justify-center px-0")}
                >
                    <LogOutIcon className="size-[18px] shrink-0" aria-hidden />
                    <span className={cn(collapsed && "sr-only")}>{isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}</span>
                </button>
            </div>
        </aside>
    );
};
