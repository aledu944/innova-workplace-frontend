import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { dashboardQueries } from "#/features/dashboard/queries/dashboard.queries";
import type { Enrollment } from "../entities/enrollment.entity";
import { enrollmentsQueries } from "../queries/enrollments.queries";
import { paymentUpdateSchema, type PriceChoice } from "../schema";
import { updatePayment } from "../server/update-payment";
import { PaymentMethod } from "../types/payment-methods.enum";

export const useUpdatePayment = (enrollment: Enrollment, onDone: () => void) => {
    const queryClient = useQueryClient();

    const updateForm = useForm({
        resolver: zodResolver(paymentUpdateSchema),
        defaultValues: {
            enrollmentId: enrollment.id,
            currentCurrency: enrollment.currency,
            currency: enrollment.currency,
            paymentMethod: enrollment.paymentMethod as PaymentMethod,
            priceMode: "KEEP" as PriceChoice,
            promotionId: enrollment.promotion?.id ?? "",
            finalPrice: String(Number(enrollment.finalPrice)),
            priceNote: enrollment.priceNote ?? "",
        },
    });

    const mutation = useMutation({
        mutationFn: updatePayment,
        onSuccess: async ({ error }) => {
            if (error) {
                toast.error(error);
                return;
            }
            toast.success("Pago actualizado");
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: enrollmentsQueries.all }),
                queryClient.invalidateQueries({ queryKey: dashboardQueries.all }),
            ]);
            onDone();
        },
        onError: () => toast.error("No se pudo actualizar el pago. Revisa tu conexión y vuelve a intentar."),
    });

    const handleUpdate = updateForm.handleSubmit((data) => mutation.mutate({ data }));

    return { updateForm, handleUpdate, isUpdating: mutation.isPending };
};
