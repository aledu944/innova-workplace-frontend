import { useNavigate } from "@tanstack/react-router";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "../ui/button";

interface Props {
    page?: number;
    totalPages?: number;
}

type PageItem = number | "ellipsis-start" | "ellipsis-end";

/** Páginas visibles: primera, última y dos alrededor de la actual, con "…" entre medio. */
export const getPageItems = (page: number, totalPages: number): PageItem[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1);

    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    const items: PageItem[] = [1];

    if (start > 2) items.push("ellipsis-start");
    for (let current = start; current <= end; current++) items.push(current);
    if (end < totalPages - 1) items.push("ellipsis-end");
    items.push(totalPages);

    return items;
};

export const PaginationButtons = ({ page = 1, totalPages = 1 }: Props) => {
    const navigate = useNavigate();

    const goTo = (nextPage: number) => {
        navigate({
            to: ".",
            search: (prev) => ({ ...prev, page: nextPage }),
        });
    };

    if (totalPages <= 1) return null;

    return (
        <nav aria-label="Paginación" className="flex items-center gap-1">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => goTo(page - 1)} aria-label="Página anterior">
                <ChevronLeftIcon className="size-4" />
                <span className="hidden sm:inline">Anterior</span>
            </Button>

            <div className="hidden items-center gap-1 sm:flex">
                {getPageItems(page, totalPages).map((item) =>
                    typeof item === "number" ? (
                        <Button
                            key={item}
                            variant={item === page ? "secondary" : "ghost"}
                            size="sm"
                            className="min-w-8"
                            aria-current={item === page ? "page" : undefined}
                            onClick={() => goTo(item)}
                        >
                            {item}
                        </Button>
                    ) : (
                        <span key={item} className="px-1 text-sm text-muted-foreground" aria-hidden>
                            …
                        </span>
                    ),
                )}
            </div>
            <span className="px-2 text-sm text-muted-foreground sm:hidden">
                {page} / {totalPages}
            </span>

            <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => goTo(page + 1)} aria-label="Página siguiente">
                <span className="hidden sm:inline">Siguiente</span>
                <ChevronRightIcon className="size-4" />
            </Button>
        </nav>
    );
};
