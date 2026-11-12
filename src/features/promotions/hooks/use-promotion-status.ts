"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { promotionsQueries } from "../queries/promotions.queries";
import { setPromotionStatus } from "../server/set-promotion-status";

export const usePromotionStatus = () => {
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: setPromotionStatus,
        mutationKey: ["set-promotion-status"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "No se pudo cambiar el estado");
                return;
            }

            toast.success(data.message);
            await queryClient.invalidateQueries({ queryKey: promotionsQueries.all });
        },
    });

    return {
        isChanging: mutation.isPending,
        setStatus: (id: string, isActive: boolean) => mutation.mutate({ data: { id, isActive } }),
    };
};
