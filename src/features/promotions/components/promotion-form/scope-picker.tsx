import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";

export type PromotionScope = "all" | "selected";

const OPTIONS: { value: PromotionScope; title: string; description: string }[] = [
    {
        value: "all",
        title: "Todos los cursos",
        description: "Todo el catálogo, incluidos los cursos que publiques mientras dure la promoción.",
    },
    {
        value: "selected",
        title: "Solo cursos elegidos",
        description: "Marca en la lista de abajo los cursos que entran en la promoción.",
    },
];

interface Props {
    value: PromotionScope;
    onChange: (value: PromotionScope) => void;
}

/** Alcance de la promoción como dos opciones visibles a la vez: no hay que adivinar qué significa "apagado". */
export const ScopePicker = ({ value, onChange }: Props) => (
    <RadioGroup
        value={value}
        onValueChange={(next) => onChange(next as PromotionScope)}
        aria-label="¿A qué cursos aplica?"
        className="grid gap-3 sm:grid-cols-2"
    >
        {OPTIONS.map((option) => (
            <label
                key={option.value}
                className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-colors hover:bg-muted/50 has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5"
            >
                <RadioGroupItem value={option.value} className="mt-0.5" />
                <span className="flex flex-col gap-1">
                    <span className="text-sm font-medium">{option.title}</span>
                    <span className="text-xs text-muted-foreground">{option.description}</span>
                </span>
            </label>
        ))}
    </RadioGroup>
);
