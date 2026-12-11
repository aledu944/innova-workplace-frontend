import type { ReactNode } from "react";
import { InboxIcon, type LucideIcon } from "lucide-react";

interface Props {
    title: string;
    description?: ReactNode;
    icon?: LucideIcon;
    /** Acción sugerida (p. ej. "Crear curso" o "Limpiar filtros"). */
    action?: ReactNode;
}

export const EmptyState = ({ title, description, icon: Icon = InboxIcon, action }: Props) => (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Icon className="size-6" aria-hidden />
        </span>
        <div className="space-y-1">
            <p className="font-medium">{title}</p>
            {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
    </div>
);
