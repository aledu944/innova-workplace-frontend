"use client";

import { PencilIcon } from "lucide-react";

import type { Promotion } from "../entities/promotion.entity";
import { usePromotion } from "../hooks/use-promotion";
import { PromotionForm } from "./promotion-form";

import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";

export const CreatePromotionDialog = () => {
    const { createForm, handleCreate, isCreating, isOpenModal, onOpenModalChange } = usePromotion();

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button>+ Nueva promoción</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Nueva promoción</DialogTitle>
                    <DialogDescription>Define fechas y el descuento por moneda (Bs y USD).</DialogDescription>
                </DialogHeader>
                <PromotionForm form={createForm} onSubmit={handleCreate} isSubmitting={isCreating} submitLabel="Crear promoción" />
            </DialogContent>
        </Dialog>
    );
};

export const EditPromotionDialog = ({ promotion }: { promotion: Promotion }) => {
    const { updateForm, handleUpdate, isUpdating, isOpenModal, onOpenModalChange } = usePromotion(promotion);

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button size="icon" variant="ghost" aria-label={`Editar ${promotion.name}`}>
                    <PencilIcon className="size-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Editar promoción</DialogTitle>
                    <DialogDescription>{promotion.name}</DialogDescription>
                </DialogHeader>
                <PromotionForm form={updateForm} onSubmit={handleUpdate} isSubmitting={isUpdating} submitLabel="Guardar cambios" />
            </DialogContent>
        </Dialog>
    );
};
