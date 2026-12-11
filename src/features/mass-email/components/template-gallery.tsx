import { Zap } from "lucide-react";

import { Badge } from "#/shared/components/ui/badge";
import { cn } from "#/shared/lib/utils";

import { EMAIL_TEMPLATE_LIST, type EmailTemplateKey } from "../constants/email-templates";

interface Props {
    value: EmailTemplateKey;
    onSelect: (key: EmailTemplateKey) => void;
}

export const TemplateGallery = ({ value, onSelect }: Props) => (
    <div role="radiogroup" aria-label="Plantillas" className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
        {EMAIL_TEMPLATE_LIST.map((template) => {
            const selected = template.key === value;
            const Icon = template.icon;

            return (
                <button
                    key={template.key}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelect(template.key)}
                    className={cn(
                        "group flex flex-col gap-3 rounded-xl border p-4 text-left transition-colors outline-none hover:bg-accent/40 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        selected && "border-primary/60 bg-primary/5",
                    )}
                >
                    <span className="flex items-center justify-between gap-2">
                        <span
                            className={cn(
                                "grid size-9 place-content-center rounded-lg bg-muted text-muted-foreground transition-colors",
                                selected && "bg-primary text-primary-foreground",
                            )}
                        >
                            <Icon className="size-4.5" aria-hidden />
                        </span>
                        {template.automatic && (
                            <Badge variant="success" title="Se envía sola al registrar una inscripción">
                                <Zap aria-hidden /> Automática
                            </Badge>
                        )}
                    </span>
                    <span className="flex flex-col gap-1">
                        <span className="text-sm font-semibold">{template.label}</span>
                        <span className="text-xs leading-relaxed text-muted-foreground">{template.description}</span>
                    </span>
                </button>
            );
        })}
    </div>
);
