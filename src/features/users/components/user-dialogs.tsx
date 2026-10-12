"use client";

import { PencilIcon } from "lucide-react";

import type { User } from "../entities/user.entity";
import { useUser } from "../hooks/use-user";
import { UserForm } from "./user-form";

import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";

export const CreateUserDialog = () => {
    const { createForm, handleCreate, isCreating, isOpenModal, onOpenModalChange } = useUser();

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button>+ Nuevo usuario</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Crea un usuario del workplace</DialogTitle>
                    <DialogDescription>Podrá iniciar sesión en este panel con el correo y la contraseña que definas.</DialogDescription>
                </DialogHeader>
                <UserForm form={createForm} onSubmit={handleCreate} isSubmitting={isCreating} submitLabel="Crear usuario" />
            </DialogContent>
        </Dialog>
    );
};

export const EditUserDialog = ({ user }: { user: User }) => {
    const { updateForm, handleUpdate, isUpdating, isOpenModal, onOpenModalChange } = useUser(user);

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button size="icon" variant="ghost" aria-label={`Editar a ${user.name} ${user.lastName}`}>
                    <PencilIcon className="size-4" />
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Editar usuario</DialogTitle>
                    <DialogDescription>
                        {user.name} {user.lastName}
                    </DialogDescription>
                </DialogHeader>
                <UserForm form={updateForm} onSubmit={handleUpdate} isEditing isSubmitting={isUpdating} submitLabel="Guardar cambios" />
            </DialogContent>
        </Dialog>
    );
};
