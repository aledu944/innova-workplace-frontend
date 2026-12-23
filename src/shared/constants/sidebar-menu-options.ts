import {
    BadgePercentIcon,
    ClipboardListIcon,
    GraduationCapIcon,
    LayoutDashboardIcon,
    LibraryBigIcon,
    MailIcon,
    NewspaperIcon,
    PresentationIcon,
    ShieldUserIcon,
    type LucideIcon,
} from "lucide-react";

export interface SidebarMenuOption {
    label: string;
    path: string;
    icon: LucideIcon;
    /** Sección del menú; sin grupo va a "Otros". */
    group?: SidebarMenuGroup;
}

export const SIDEBAR_MENU_GROUPS = ["General", "Académico", "Contenido", "Comercial", "Administración"] as const;
export type SidebarMenuGroup = (typeof SIDEBAR_MENU_GROUPS)[number] | "Otros";

export const SIDEBAR_MENU_OPTIONS: SidebarMenuOption[] = [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboardIcon, group: "General" },
    { label: "Cursos", path: "/admin/courses", icon: LibraryBigIcon, group: "Académico" },
    { label: "Inscripciones", path: "/admin/enrollments", icon: ClipboardListIcon, group: "Académico" },
    { label: "Estudiantes", path: "/admin/students", icon: GraduationCapIcon, group: "Académico" },
    { label: "Profesores", path: "/admin/instructors", icon: PresentationIcon, group: "Académico" },
    { label: "Blog", path: "/admin/blog", icon: NewspaperIcon, group: "Contenido" },
    { label: "Promociones", path: "/admin/promotions", icon: BadgePercentIcon, group: "Comercial" },
    { label: "Correo masivo", path: "/admin/emails", icon: MailIcon, group: "Comercial" },
    { label: "Usuarios", path: "/admin/users", icon: ShieldUserIcon, group: "Administración" },
];

/** Agrupa las opciones respetando el orden de SIDEBAR_MENU_GROUPS. */
export const groupSidebarOptions = (options: SidebarMenuOption[]) => {
    const order: SidebarMenuGroup[] = [...SIDEBAR_MENU_GROUPS, "Otros"];
    return order
        .map((group) => ({ group, options: options.filter((option) => (option.group ?? "Otros") === group) }))
        .filter(({ options }) => options.length > 0);
};
