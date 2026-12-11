import type { ReactNode } from "react";
import { Link, type LinkOptions } from "@tanstack/react-router";
import { ChevronRightIcon } from "lucide-react";

export interface Breadcrumb {
    label: string;
    /** Sin `link` se muestra como página actual (no navegable). */
    link?: LinkOptions;
}

interface Props {
    title: ReactNode;
    description?: ReactNode;
    breadcrumbs?: Breadcrumb[];
    /** Botones o acciones principales de la página, alineados a la derecha. */
    actions?: ReactNode;
}

/** Encabezado común de las páginas del panel: migas, título, descripción y acciones. */
export const PageHeader = ({ title, description, breadcrumbs, actions }: Props) => (
    <header className="pt-6 pb-6 lg:pt-8">
        <div className="container flex flex-col gap-3">
            {breadcrumbs && breadcrumbs.length > 0 && (
                <nav aria-label="Migas de pan">
                    <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
                        {breadcrumbs.map((crumb, index) => (
                            <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                                {index > 0 && <ChevronRightIcon className="size-3.5" aria-hidden />}
                                {crumb.link ? (
                                    <Link {...crumb.link} preload="intent" className="transition-colors hover:text-foreground">
                                        {crumb.label}
                                    </Link>
                                ) : (
                                    <span aria-current="page" className="text-foreground">
                                        {crumb.label}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ol>
                </nav>
            )}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0 space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">{title}</h1>
                    {description && <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
        </div>
    </header>
);
