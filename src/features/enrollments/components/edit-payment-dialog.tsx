import { useQuery } from "@tanstack/react-query";
import { FormProvider } from "react-hook-form";

import type { Enrollment } from "../entities/enrollment.entity";
import { useUpdatePayment } from "../hooks/use-update-payment";
import { enrollmentsQueries } from "../queries/enrollments.queries";
import { PriceFields } from "./price-fields";

import { Button } from "#/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "#/shared/components/ui/dialog";
import { Spinner } from "#/shared/components/ui/spinner";
import { formatCurrency, formatPaymentMethod } from "#/shared/helpers";

const dateTime = new Intl.DateTimeFormat("es-BO", { dateStyle: "medium", timeStyle: "short" });

interface Props {
    enrollment: Enrollment;
    onClose: () => void;
}

/** Se monta solo al abrirse: el formulario siempre parte de lo que está registrado. */
export const EditPaymentDialog = ({ enrollment, onClose }: Props) => {
    const { updateForm, handleUpdate, isUpdating } = useUpdatePayment(enrollment, onClose);
    const { data: changes } = useQuery(enrollmentsQueries.priceChanges(enrollment.id));

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="flex h-[min(48rem,92dvh)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
                <DialogHeader className="border-b p-6 pb-4">
                    <DialogTitle>Editar pago</DialogTitle>
                    <DialogDescription>
                        {enrollment.student.name} {enrollment.student.lastName} · {enrollment.course.title}
                    </DialogDescription>
                </DialogHeader>

                <FormProvider {...updateForm}>
                    <form onSubmit={handleUpdate} className="flex min-h-0 flex-1 flex-col">
                        <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
                            <PriceFields
                                courseId={enrollment.course.id}
                                enrollmentId={enrollment.id}
                                currentPaid={Number(enrollment.finalPrice)}
                            />
                            {Boolean(changes?.length) && (
                                <section className="space-y-2 border-t pt-4">
                                    <h3 className="text-sm font-semibold">Cambios anteriores</h3>
                                    <ul className="space-y-2 text-sm">
                                        {changes?.map((change) => (
                                            <li key={change.id} className="flex flex-wrap justify-between gap-x-4">
                                                <span className="tabular-nums">
                                                    {formatCurrency(change.previous.finalPrice, change.previous.currency)} →{" "}
                                                    {formatCurrency(change.next.finalPrice, change.next.currency)} ·{" "}
                                                    {formatPaymentMethod(change.next.paymentMethod)}
                                                </span>
                                                <span className="text-muted-foreground">
                                                    {change.changedBy} · {dateTime.format(change.createdAt)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </div>
                        <div className="flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end">
                            <Button type="button" variant="outline" onClick={onClose} disabled={isUpdating}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isUpdating}>
                                {isUpdating && <Spinner />}
                                Guardar pago
                            </Button>
                        </div>
                    </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};
