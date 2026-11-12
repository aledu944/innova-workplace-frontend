"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import type { Promotion } from "../entities/promotion.entity";
import { PromotionMapper } from "../mappers/promotion.mapper";
import { promotionsQueries } from "../queries/promotions.queries";
import { promotionFormSchema, type PromotionFormValues } from "../schema";
import { createPromotion } from "../server/create-promotion";
import { updatePromotion } from "../server/update-promotion";

const EMPTY_PROMOTION: PromotionFormValues = {
    name: "",
    badgeText: "",
    startsAt: "",
    endsAt: "",
    percentBob: 50,
    percentUsd: 40,
    scope: "all",
    showBanner: true,
    selectedCourseIds: [],
    overrides: [],
};

export const usePromotion = (promotion?: Promotion) => {
    const queryClient = useQueryClient();
    const [isOpenModal, setIsOpenModal] = useState(false);

    const createForm = useForm<PromotionFormValues>({
        resolver: zodResolver(promotionFormSchema),
        defaultValues: EMPTY_PROMOTION,
    });

    const updateForm = useForm<PromotionFormValues>({
        resolver: zodResolver(promotionFormSchema),
        defaultValues: promotion ? PromotionMapper.fromEntityToFormValues(promotion) : EMPTY_PROMOTION,
    });

    useEffect(() => {
        if (promotion) updateForm.reset(PromotionMapper.fromEntityToFormValues(promotion));
    }, [promotion, updateForm]);

    const revalidate = () => queryClient.invalidateQueries({ queryKey: promotionsQueries.all });

    const createMutation = useMutation({
        mutationFn: createPromotion,
        mutationKey: ["create-promotion"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Error al crear la promoción");
                return;
            }

            createForm.reset(EMPTY_PROMOTION);
            toast.success(data.message);
            await revalidate();
            setIsOpenModal(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: updatePromotion,
        mutationKey: ["update-promotion"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Error al actualizar la promoción");
                return;
            }

            toast.success(data.message);
            await revalidate();
            setIsOpenModal(false);
        },
    });

    return {
        createForm,
        updateForm,
        isOpenModal,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        onOpenModalChange: setIsOpenModal,
        handleCreate: createForm.handleSubmit((values) =>
            createMutation.mutate({ data: PromotionMapper.fromFormValuesToPayload(values) }),
        ),
        handleUpdate: updateForm.handleSubmit((values) =>
            updateMutation.mutate({
                data: { ...PromotionMapper.fromFormValuesToPayload(values), id: promotion?.id ?? "" },
            }),
        ),
    };
};
