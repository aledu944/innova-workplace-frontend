import type { ReactNode } from "react";
import { InboxIcon, type LucideIcon } from "lucide-react";
import { Chevrons } from "./chevrons";

interface Props {
    title: string;
    description?: ReactNode;
    icon?: LucideIcon;
    /** Acción sugerida (p. ej. "Crear curso" o "Limpiar filtros"). */
    action?: ReactNode;
}

export const EmptyState = ({ title, description, icon: Icon = InboxIcon, action }: Props) => (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <span className="flex items-center gap-3 text-primary/50">
            <span className="w-3 overflow-hidden"><Chevrons className="h-6 w-9 max-w-none" /></span>
            <Icon className="size-7 text-muted-foreground" aria-hidden />
            <span className="flex w-3 justify-end overflow-hidden"><Chevrons className="h-6 w-9 max-w-none shrink-0" /></span>
        </span>
        <div className="space-y-1">
            <p className="font-medium">{title}</p>
            {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
    </div>
);
