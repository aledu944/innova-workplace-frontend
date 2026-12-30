import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDownIcon, LogOutIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";

import Logo from "#/assets/images/logo.png";
import { useLogout } from "#/features/auth/hooks/use-logout";
import { cn } from "#/shared/lib/utils";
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
    /** Quién tiene la sesión abierta. */
    user?: { name: string; email: string };
    className?: string;
}

const MENU_GROUPS = groupSidebarOptions(SIDEBAR_MENU_OPTIONS);

const ICON_BUTTON =
    "flex size-8 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground/50 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:pointer-events-none disabled:opacity-50";

const initials = (name: string) =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("");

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
        className="group/link flex h-11 items-center gap-3.5 rounded-2xl border border-transparent px-3.5 text-[15px] text-sidebar-foreground/70 transition-colors outline-none hover:bg-white/6 hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        activeProps={{ className: "primary-gradient font-medium hover:brightness-110" }}
    >
        <option.icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
        <span className="flex-1 truncate">{option.label}</span>
        {badge ? (
            <span className="rounded-full bg-white/8 px-2 py-0.5 text-xs tabular-nums group-aria-[current=page]/link:bg-white/20">{badge}</span>
        ) : null}
    </Link>
);

export const Sidebar = ({ collapsed = false, onToggleCollapsed, onNavigate, badges, user, className }: Props) => {
    const { logout, isLoggingOut } = useLogout();
    const pathname = useRouterState({ select: (state) => state.location.pathname });
    const [closed, setClosed] = useState<string[]>([]);

    const isActive = (path: string) => pathname === path || pathname.startsWith(`${path}/`);
    const toggleGroup = (group: string) =>
        setClosed((current) => (current.includes(group) ? current.filter((name) => name !== group) : [...current, group]));

    return (
        <aside
            className={cn(
                "flex h-full flex-col border-r border-white/8 bg-body transition-all",
                collapsed ? "w-20" : "w-72",
                className,
            )}
        >
            <div className={cn("flex shrink-0 items-center gap-2 px-6 pt-6 pb-5", collapsed && "flex-col px-0")}>
                <Link
                    to="/admin/dashboard"
                    search={DEFAULT_LIST_SEARCH}
                    onClick={onNavigate}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                    aria-label="Ir al dashboard"
                >
                    <img src={Logo} alt="" className="w-9 shrink-0 object-contain" />
                    {!collapsed && (
                        <span className="leading-tight">
                            <span className="block font-display text-lg font-semibold">Innova Code</span>
                            <span className="block text-xs text-sidebar-foreground/50">Workplace</span>
                        </span>
                    )}
                </Link>
                {onToggleCollapsed && (
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        className={cn(ICON_BUTTON, "hover:bg-sidebar-accent hover:text-sidebar-foreground")}
                        aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
                        title={collapsed ? "Expandir menú" : "Contraer menú"}
                    >
                        {collapsed ? <PanelLeftOpenIcon className="size-4" /> : <PanelLeftCloseIcon className="size-4" />}
                    </button>
                )}
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-2" aria-label="Menú principal">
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
                                                "flex h-12 w-full items-center justify-center rounded-2xl text-sidebar-foreground/70 transition-colors outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                                                current && "primary-gradient",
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
                    MENU_GROUPS.map(({ group, options }, index) => {
                        // El primer grupo, si tiene una sola opción, va suelto y sin título.
                        const standalone = index === 0 && options.length === 1;
                        const isOpen = standalone || !closed.includes(group);
                        return (
                            <div key={group} className="mb-4">
                                {!standalone && (
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(group)}
                                        aria-expanded={isOpen}
                                        className="mb-1 flex h-8 w-full items-center justify-between rounded-lg px-3.5 text-xs font-medium text-sidebar-foreground/45 transition-colors outline-none hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                                    >
                                        {group}
                                        <ChevronDownIcon className={cn("size-3.5 transition-transform", !isOpen && "-rotate-90")} aria-hidden />
                                    </button>
                                )}
                                {isOpen && (
                                    <ul className="space-y-1">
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

            <div className="shrink-0 p-4">
                <div
                    className={cn(
                        "glass flex items-center gap-3 rounded-2xl p-3",
                        collapsed && "flex-col gap-2 p-1.5",
                    )}
                >
                    <span
                        className="primary-gradient flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                        title={collapsed ? user?.name : undefined}
                        aria-hidden
                    >
                        {initials(user?.name || "Innova Code")}
                    </span>
                    {!collapsed && (
                        <span className="min-w-0 flex-1 leading-tight">
                            <span className="block truncate text-sm font-medium">{user?.name || "Mi cuenta"}</span>
                            <span className="block truncate text-xs text-sidebar-foreground/50">{user?.email}</span>
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={() => logout({})}
                        disabled={isLoggingOut}
                        className={cn(ICON_BUTTON, "hover:bg-destructive/20 hover:text-sidebar-foreground")}
                        aria-label={isLoggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
                        title="Cerrar sesión"
                    >
                        <LogOutIcon className="size-4" aria-hidden />
                    </button>
                </div>
            </div>
        </aside>
    );
};
