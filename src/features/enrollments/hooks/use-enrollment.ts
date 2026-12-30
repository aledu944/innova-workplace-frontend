import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { dashboardQueries } from "#/features/dashboard/queries/dashboard.queries";
import { enrollmentsQueries } from "../queries/enrollments.queries";
import { enrollmentCreateSchema, type PriceChoice } from "../schema";
import { PaymentMethod } from "../types/payment-methods.enum";
import { createEnrollment } from "../server/create-enrollment";

const getDefaultEnrollmentValues = () => ({
    courseId: '',
    studentId: '',
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    currency: 'BOB' as 'BOB' | 'USD',
    priceMode: 'AUTO' as PriceChoice,
    promotionId: '',
    finalPrice: '',
    priceNote: '',
});

export const useEnrollment = () => {

    const queryClient = useQueryClient();
    const [isOpenModal, setIsOpenModal] = useState(false);

    // ======== FORMS ==========
    const createForm = useForm({
        resolver: zodResolver(enrollmentCreateSchema),
        defaultValues: getDefaultEnrollmentValues(),
    });

    const onOpenModalChange = (open: boolean) => {
        setIsOpenModal(open);
    };

    // ========= MUTATIONS ==========
    const createMutation = useMutation({
        mutationFn: createEnrollment,
        mutationKey: ["create-enrollment"],
        onSuccess: async ({ data, error }) => {
            if (error) {
                toast.error(error);
                return;
            }

            if (!data) {
                toast.error("Error al crear la inscripción");
                return;
            }

            createForm.reset(getDefaultEnrollmentValues());
            toast.success("Inscripción creada exitosamente");
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: enrollmentsQueries.all }),
                queryClient.invalidateQueries({ queryKey: dashboardQueries.all }),
            ]);
            setIsOpenModal(false);
        },
        onError: () => toast.error("No se pudo crear la inscripción. Vuelve a intentar."),
    })

    // ========== HANDLERS ==========
    const handleCreate = createForm.handleSubmit((data) => createMutation.mutate({ data }));

    return {
        createForm,
        isOpenModal,

        isCreating: createMutation.isPending,

        onOpenModalChange,
        handleCreate,
    }
};