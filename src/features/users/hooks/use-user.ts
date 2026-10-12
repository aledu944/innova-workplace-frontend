"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import type { User } from "../entities/user.entity";
import { usersQueries } from "../queries/users.queries";
import { createUser } from "../server/create-user";
import { updateUser } from "../server/update-user";
import { userCreateFormSchema, userFormSchema, type UserFormInput } from "../schema";

const EMPTY_USER: UserFormInput = { name: "", lastName: "", email: "", password: "" };

const toFormValues = (user: User): UserFormInput => ({
    id: user.id,
    name: user.name,
    lastName: user.lastName,
    email: user.email,
    password: "",
});

export const useUser = (user?: User) => {
    const queryClient = useQueryClient();
    const [isOpenModal, setIsOpenModal] = useState(false);

    const createForm = useForm<UserFormInput>({
        resolver: zodResolver(userCreateFormSchema),
        defaultValues: EMPTY_USER,
    });

    const updateForm = useForm<UserFormInput>({
        resolver: zodResolver(userFormSchema),
        defaultValues: user ? toFormValues(user) : EMPTY_USER,
    });

    useEffect(() => {
        if (user) updateForm.reset(toFormValues(user));
    }, [user, updateForm]);

    const revalidate = () => queryClient.invalidateQueries({ queryKey: usersQueries.all });

    const createMutation = useMutation({
        mutationFn: createUser,
        mutationKey: ["create-user"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Error al crear el usuario");
                return;
            }

            createForm.reset(EMPTY_USER);
            toast.success(data.message);
            await revalidate();
            setIsOpenModal(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: updateUser,
        mutationKey: ["update-user"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Error al actualizar el usuario");
                return;
            }

            updateForm.setValue("password", "");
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
        handleCreate: createForm.handleSubmit(({ id: _id, password, ...values }) =>
            createMutation.mutate({ data: { ...values, password: password ?? "" } }),
        ),
        handleUpdate: updateForm.handleSubmit(({ password, ...values }) =>
            updateMutation.mutate({ data: { ...values, id: user?.id ?? "", password: password || undefined } }),
        ),
    };
};
