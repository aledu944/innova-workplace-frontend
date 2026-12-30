import { useId, useRef } from "react";

import type { Instructor } from "../entities/instructor.entity";
import { useSignature } from "../hooks/use-signature";

import { Button } from "#/shared/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "#/shared/components/ui/field";
import { Spinner } from "#/shared/components/ui/spinner";

export const SignatureField = ({ instructor }: { instructor: Instructor }) => {
    const id = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const { preview, isPending, handleFile, handleSave, handleDiscard, handleRemove } = useSignature(instructor);
    const pick = () => inputRef.current?.click();

    return (
        <Field>
            <FieldLabel htmlFor={id}>Firma para certificados</FieldLabel>
            <input
                ref={inputRef}
                id={id}
                type="file"
                accept="image/png,image/jpeg"
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                    void handleFile(event.target.files?.[0]);
                    // Permite volver a elegir el mismo archivo.
                    event.target.value = "";
                }}
            />

            {preview ? (
                <>
                    {/* Blanco fijo: así se verá sobre el papel del certificado. */}
                    <div className="flex h-32 items-center justify-center rounded-md border bg-white p-4">
                        <img src={preview} alt="Vista previa de la firma" className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button type="button" size="sm" onClick={handleSave} disabled={isPending}>
                            {isPending && <Spinner />}
                            Guardar firma
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={pick} disabled={isPending}>
                            Elegir otra
                        </Button>
                        <Button type="button" size="sm" variant="ghost" onClick={handleDiscard} disabled={isPending}>
                            Descartar
                        </Button>
                    </div>
                </>
            ) : (
                <div className="flex flex-wrap items-center gap-2">
                    {instructor.hasSignature && <span className="mr-2 text-sm">Firma cargada</span>}
                    <Button type="button" size="sm" variant="outline" onClick={pick} disabled={isPending}>
                        {instructor.hasSignature ? "Reemplazar" : "Subir firma"}
                    </Button>
                    {instructor.hasSignature && (
                        <Button type="button" size="sm" variant="ghost" onClick={handleRemove} disabled={isPending}>
                            {isPending && <Spinner />}
                            Quitar
                        </Button>
                    )}
                </div>
            )}

            <FieldDescription>
                {instructor.hasSignature
                    ? "Si la cambias o la quitas, también cambia en los certificados ya emitidos que la llevan."
                    : "Opcional. Sirve una foto en PNG o JPG de la firma sobre papel blanco: el fondo se quita solo."}
            </FieldDescription>
        </Field>
    );
};
