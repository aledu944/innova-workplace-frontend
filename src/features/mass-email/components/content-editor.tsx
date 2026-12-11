import { useRef, useState, type SyntheticEvent } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import MDEditor from "@uiw/react-md-editor/nohighlight";
import "@uiw/react-md-editor/markdown-editor.css";
import { Braces } from "lucide-react";

import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Input } from "#/shared/components/ui/input";

import { EMAIL_VARIABLE_GROUPS, EMAIL_VARIABLES } from "../constants/email-variables";
import type { MassEmailFormValues } from "../schemas/mass-email-form.schema";

interface Props {
    form: UseFormReturn<MassEmailFormValues>;
}

type InsertTarget = "draft.subject" | "draft.body" | "draft.ctaLabel" | "draft.ctaUrl";

const TARGET_LABELS: Record<InsertTarget, string> = {
    "draft.subject": "el asunto",
    "draft.body": "el contenido",
    "draft.ctaLabel": "el texto del botón",
    "draft.ctaUrl": "el enlace del botón",
};

/** Asunto, contenido en markdown y botón, con una paleta que inserta variables donde está el cursor. */
export const ContentEditor = ({ form }: Props) => {
    const [target, setTarget] = useState<InsertTarget>("draft.body");
    const caret = useRef({ start: -1, end: -1 });

    const track = (name: InsertTarget) => (event: SyntheticEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setTarget(name);
        caret.current = { start: event.currentTarget.selectionStart ?? -1, end: event.currentTarget.selectionEnd ?? -1 };
    };

    const insert = (variable: string) => {
        const token = `{{${variable}}}`;
        const value = form.getValues(target);
        const start = caret.current.start < 0 ? value.length : caret.current.start;
        const end = caret.current.end < 0 ? start : caret.current.end;

        form.setValue(target, value.slice(0, start) + token + value.slice(end), { shouldDirty: true, shouldValidate: true });
        caret.current = { start: start + token.length, end: start + token.length };
    };

    const caretProps = (name: InsertTarget) => ({
        onSelect: track(name),
        onKeyUp: track(name),
        onClick: track(name),
        onFocus: track(name),
    });

    return (
        <div className="flex flex-col gap-5">
            <Controller
                name="draft.subject"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="draft-subject">
                            Asunto <span className="text-destructive">*</span>
                        </FieldLabel>
                        <Input
                            {...field}
                            {...caretProps("draft.subject")}
                            id="draft-subject"
                            placeholder="Ej.: {{nombre}}, tu clase empieza mañana"
                            aria-invalid={fieldState.invalid}
                            autoComplete="off"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <div className="rounded-xl border bg-muted/30 p-3" aria-label="Variables de personalización">
                <p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Braces className="size-3.5" aria-hidden />
                    Clic para insertar en {TARGET_LABELS[target]}. Cada estudiante recibe sus propios datos.
                </p>
                <div className="flex flex-col gap-2">
                    {EMAIL_VARIABLE_GROUPS.map((group) => (
                        <div key={group.label} className="flex flex-wrap items-center gap-1.5">
                            <span className="w-20 shrink-0 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                                {group.label}
                            </span>
                            {group.variables.map((variable) => (
                                <button
                                    key={variable}
                                    type="button"
                                    title={EMAIL_VARIABLES[variable]}
                                    // mousedown: no robar el foco (ni el cursor) del campo activo.
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => insert(variable)}
                                    className="rounded-md border border-primary/25 bg-primary/10 px-1.5 py-0.5 font-mono text-[11px] text-primary transition-colors hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                                >
                                    {`{{${variable}}}`}
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <Controller
                name="draft.body"
                control={form.control}
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor="draft-body">
                            Contenido <span className="text-destructive">*</span>
                        </FieldLabel>
                        <div data-color-mode="dark">
                            <MDEditor
                                value={field.value}
                                onChange={(value) => field.onChange(value ?? "")}
                                onBlur={field.onBlur}
                                height={340}
                                preview="edit"
                                textareaProps={{
                                    id: "draft-body",
                                    placeholder: "# Título\n\nEscribe el mensaje en markdown.",
                                    ...caretProps("draft.body"),
                                }}
                            />
                        </div>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                )}
            />

            <div className="grid gap-5 sm:grid-cols-[1fr_2fr]">
                <Controller
                    name="draft.ctaLabel"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="draft-cta-label">Texto del botón</FieldLabel>
                            <Input
                                {...field}
                                {...caretProps("draft.ctaLabel")}
                                id="draft-cta-label"
                                placeholder="Sin botón"
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
                <Controller
                    name="draft.ctaUrl"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="draft-cta-url">Enlace del botón</FieldLabel>
                            <Input
                                {...field}
                                {...caretProps("draft.ctaUrl")}
                                id="draft-cta-url"
                                placeholder="https://... o {{enlace_aula}}"
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                                className="font-mono text-xs"
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                    )}
                />
            </div>
        </div>
    );
};
