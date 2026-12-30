import { useQuery } from "@tanstack/react-query";
import { Controller } from "react-hook-form";

import { CERTIFICATE_TYPES } from "../constants/certificate-types";
import type { CertificateSigner } from "../entities/certificate.entity";
import type { Enrollment } from "../entities/enrollment.entity";
import { useCertificateForm } from "../hooks/use-certificate-form";
import { enrollmentsQueries } from "../queries/enrollments.queries";

import { Button } from "#/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "#/shared/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel, FieldLegend, FieldSet } from "#/shared/components/ui/field";
import { RadioGroup, RadioGroupItem } from "#/shared/components/ui/radio-group";
import { Spinner } from "#/shared/components/ui/spinner";
import { Switch } from "#/shared/components/ui/switch";

interface Props {
    enrollment: Enrollment;
    onClose: () => void;
}

/** Por qué no se puede añadir la firma de un docente. */
const explainMissingSigner = (signers: CertificateSigner[]) => {
    const unsigned = signers.find(({ status }) => status === "NO_SIGNATURE");
    if (unsigned) return `Firmará solo el director. Para añadir a ${unsigned.name}, sube su firma en Profesores.`;
    if (signers.length > 0) return "Firmará solo el director, que también es el docente del curso.";
    return "Firmará solo el director: el curso no tiene un docente asignado.";
};

/** Se monta solo al abrirse: el formulario siempre parte de lo que está registrado. */
export const CertificateDialog = ({ enrollment, onClose }: Props) => {
    const { certificate } = enrollment;
    const { form, handleSubmit, isPending } = useCertificateForm(enrollment, onClose);
    const { data: signers, isError } = useQuery(enrollmentsQueries.certificateSigners(enrollment.id));

    const currentId = certificate?.instructorId ?? null;
    const options = signers?.filter(({ id, status }) => status === "AVAILABLE" || id === currentId) ?? [];
    // Quien ya firma sigue visible aunque el curso haya cambiado de docente.
    if (signers && currentId && !options.some(({ id }) => id === currentId)) {
        options.push({ id: currentId, name: "el docente anterior", status: "AVAILABLE" });
    }

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[92dvh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{certificate ? "Editar certificado" : "Generar certificado"}</DialogTitle>
                    <DialogDescription>
                        {enrollment.student.name} {enrollment.student.lastName} · {enrollment.course.title}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
                    <Controller
                        name="type"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <FieldSet>
                                <FieldLegend variant="label">Tipo de certificado</FieldLegend>
                                <RadioGroup value={field.value ?? ""} onValueChange={field.onChange} aria-invalid={fieldState.invalid}>
                                    {CERTIFICATE_TYPES.map(({ value, label, description }) => (
                                        <Field key={value} orientation="horizontal">
                                            <RadioGroupItem value={value} id={`certificate-${value}`} onBlur={field.onBlur} />
                                            <div className="flex flex-col gap-1">
                                                <FieldLabel htmlFor={`certificate-${value}`}>{label}</FieldLabel>
                                                <FieldDescription>{description}</FieldDescription>
                                            </div>
                                        </Field>
                                    ))}
                                </RadioGroup>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </FieldSet>
                        )}
                    />

                    <Controller
                        name="instructorId"
                        control={form.control}
                        render={({ field }) => (
                            <FieldSet>
                                <FieldLegend variant="label">Firmas</FieldLegend>
                                {options.map(({ id, name }) => (
                                    <Field key={id} orientation="horizontal">
                                        <Switch
                                            id={`signer-${id}`}
                                            checked={field.value === id}
                                            onCheckedChange={(checked) => field.onChange(checked ? id : null)}
                                        />
                                        <div className="flex flex-col gap-1">
                                            <FieldLabel htmlFor={`signer-${id}`}>Incluir la firma de {name}</FieldLabel>
                                            <FieldDescription>Irá junto a la del director, que siempre aparece.</FieldDescription>
                                        </div>
                                    </Field>
                                ))}
                                {options.length === 0 && (
                                    <FieldDescription>
                                        {isError
                                            ? "No se pudo consultar al docente del curso. Si continúas, firmará solo el director."
                                            : signers
                                              ? explainMissingSigner(signers)
                                              : "Consultando al docente del curso…"}
                                    </FieldDescription>
                                )}
                            </FieldSet>
                        )}
                    />

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending && <Spinner />}
                            {certificate ? "Guardar cambios" : "Generar certificado"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};
