import { useEffect, useState, type KeyboardEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { SearchIcon } from "lucide-react";

import { cn } from "#/shared/lib/utils";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import { DEFAULT_LIST_SEARCH, SIDEBAR_MENU_OPTIONS } from "../constants";

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/** Salto a cualquier sección con Ctrl/⌘ + K. */
export const CommandPalette = () => {
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const onKeyDown = (event: globalThis.KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setOpen((current) => !current);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    const results = SIDEBAR_MENU_OPTIONS.filter((option) => normalize(`${option.label} ${option.group}`).includes(normalize(query)));

    const onOpenChange = (next: boolean) => {
        setOpen(next);
        setQuery("");
        setIndex(0);
    };

    const go = (path: string) => {
        onOpenChange(false);
        void navigate({ to: path, search: DEFAULT_LIST_SEARCH });
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setIndex((current) => (current + step + results.length) % (results.length || 1));
        }
        if (event.key === "Enter" && results[index]) go(results[index].path);
    };

    return (
        <>
            <button
                type="button"
                onClick={() => onOpenChange(true)}
                className="ml-auto flex h-9 items-center gap-2 rounded-lg border bg-raised px-3 text-sm text-muted-foreground transition-colors outline-none hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring sm:w-64"
            >
                <SearchIcon className="size-4" aria-hidden />
                <span className="hidden flex-1 text-left sm:inline">Ir a una sección</span>
                <kbd className="hidden rounded border bg-muted px-1.5 text-[11px] sm:inline">Ctrl K</kbd>
                <span className="sr-only sm:hidden">Ir a una sección</span>
            </button>

            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent showCloseButton={false} className="top-[20%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-md">
                    <DialogTitle className="sr-only">Ir a una sección</DialogTitle>
                    <DialogDescription className="sr-only">Escribe, elige con las flechas y confirma con Enter.</DialogDescription>
                    <div className="flex items-center gap-3 border-b px-4">
                        <SearchIcon className="size-4 text-muted-foreground" aria-hidden />
                        <input
                            autoFocus
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setIndex(0);
                            }}
                            onKeyDown={onKeyDown}
                            placeholder="Cursos, inscripciones, usuarios…"
                            aria-label="Buscar sección"
                            className="h-12 flex-1 bg-transparent text-sm outline-none"
                        />
                    </div>
                    <ul className="max-h-72 overflow-y-auto p-2">
                        {results.map((option, position) => (
                            <li key={option.path}>
                                <button
                                    type="button"
                                    onClick={() => go(option.path)}
                                    onMouseMove={() => setIndex(position)}
                                    aria-current={position === index}
                                    className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm", position === index && "bg-primary/15")}
                                >
                                    <option.icon className="size-4 text-primary-bright" aria-hidden />
                                    <span className="flex-1">{option.label}</span>
                                    <span className="text-xs text-muted-foreground">{option.group}</span>
                                </button>
                            </li>
                        ))}
                        {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted-foreground">Ninguna sección se llama así.</li>}
                    </ul>
                </DialogContent>
            </Dialog>
        </>
    );
};
