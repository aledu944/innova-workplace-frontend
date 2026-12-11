import { useEffect, useRef, useState } from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { useDataTableSearch } from "#/shared/hooks/use-data-table-search";
import { useDebouncedValue } from "#/shared/hooks/use-debounced-value";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "../ui/input-group";

interface Props {
    placeholder: string;
}

/** Busca mientras se escribe (con debounce) y guarda el término en la URL. */
export const DataTableSearchInput = ({ placeholder }: Props) => {
    const { search, setSearch } = useDataTableSearch();
    const [searchInput, setSearchInput] = useState(search);
    const debounced = useDebouncedValue(searchInput.trim(), 350);
    const lastSent = useRef(search);

    // La URL manda: si cambia desde fuera (atrás/adelante, limpiar filtros), se refleja en el input.
    useEffect(() => {
        if (search !== lastSent.current) {
            lastSent.current = search;
            setSearchInput(search);
        }
    }, [search]);

    useEffect(() => {
        if (debounced !== lastSent.current) {
            lastSent.current = debounced;
            setSearch(debounced);
        }
    }, [debounced, setSearch]);

    return (
        <InputGroup className="w-full sm:max-w-xs">
            <InputGroupAddon>
                <SearchIcon className="size-4" aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === "Escape") setSearchInput("");
                }}
                placeholder={placeholder}
                aria-label={placeholder}
            />
            {searchInput && (
                <InputGroupAddon align="inline-end">
                    <InputGroupButton size="icon-xs" onClick={() => setSearchInput("")} aria-label="Limpiar búsqueda">
                        <XIcon className="size-3.5" />
                    </InputGroupButton>
                </InputGroupAddon>
            )}
        </InputGroup>
    );
};
