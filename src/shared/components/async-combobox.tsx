import { useCallback, useRef, useState, type ReactNode } from "react";

import {
    Combobox,
    ComboboxContent,
    ComboboxGroup,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "#/shared/components/ui/combobox";

interface Props<T> {
    id?: string;
    items: T[];
    value: string;
    onValueChange: (value: string) => void;
    getValue: (item: T) => string;
    getLabel: (item: T) => string;
    renderItem?: (item: T) => ReactNode;
    onSearchChange: (search: string) => void;
    onOpenChange?: (open: boolean) => void;
    isLoading?: boolean;
    invalid?: boolean;
    selectedLabel?: string;
    placeholder?: string;
    emptyText?: string;
    showClear?: boolean;
}

/**
 * Combobox controlado por id con búsqueda remota. Es neutral al dominio: el
 * padre (Field + FieldLabel) provee label y errores, y el feature provee los datos.
 */
export const AsyncCombobox = <T,>({
    id,
    items,
    value,
    onValueChange,
    getValue,
    getLabel,
    renderItem,
    onSearchChange,
    onOpenChange,
    isLoading = false,
    invalid,
    selectedLabel,
    placeholder,
    emptyText = "No encontrado.",
    showClear = true,
}: Props<T>) => {
    const [open, setOpen] = useState(false);
    // Dentro de un Dialog modal (Radix) el popup debe montarse en el propio diálogo:
    // si se monta en <body>, Radix bloquea los clics y solo funciona el teclado.
    const [portalContainer, setPortalContainer] = useState<HTMLElement | null>(null);
    const anchorRef = useCallback((node: HTMLDivElement | null) => {
        setPortalContainer(node?.closest<HTMLElement>('[data-slot="dialog-content"]') ?? null);
    }, []);
    const [searchInput, setSearchInput] = useState("");
    const knownLabels = useRef(new Map<string, string>());

    for (const item of items) {
        knownLabels.current.set(getValue(item), getLabel(item));
    }

    const getSelectedLabel = () =>
        value ? (knownLabels.current.get(value) ?? selectedLabel ?? "") : "";

    const updateSearch = (search: string) => {
        setSearchInput(search);
        onSearchChange(search);
    };

    return (
        <Combobox
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen);
                onOpenChange?.(nextOpen);
                if (nextOpen) updateSearch("");
            }}
            value={value || null}
            onValueChange={(nextValue) => {
                onValueChange(nextValue ?? "");
                updateSearch("");
                if (nextValue) setOpen(false);
            }}
            inputValue={open ? searchInput : getSelectedLabel()}
            onInputValueChange={updateSearch}
            itemToStringLabel={(itemValue) => knownLabels.current.get(itemValue) ?? selectedLabel ?? ""}
            filter={null}
            modal={false}
        >
            <div ref={anchorRef} className="contents">
                <ComboboxInput
                    id={id}
                    className="w-full"
                    placeholder={placeholder}
                    aria-invalid={invalid}
                    showClear={showClear}
                />
            </div>
            <ComboboxContent className="z-[60] min-w-[max(var(--anchor-width),20rem)]" container={portalContainer ?? undefined}>
                {isLoading ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">Cargando...</div>
                ) : items.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">{emptyText}</div>
                ) : (
                    <ComboboxList>
                        <ComboboxGroup>
                            {items.map((item) => (
                                <ComboboxItem key={getValue(item)} value={getValue(item)}>
                                    {renderItem ? renderItem(item) : getLabel(item)}
                                </ComboboxItem>
                            ))}
                        </ComboboxGroup>
                    </ComboboxList>
                )}
            </ComboboxContent>
        </Combobox>
    );
};
