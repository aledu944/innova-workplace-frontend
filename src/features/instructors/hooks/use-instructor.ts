"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import type { Instructor } from "../entities/instructor.entity";
import { instructorsQueries } from "../queries/instructors.queries";
import { createInstructor } from "../server/create-instructor";
import { updateInstructor } from "../server/update-instructor";
import { instructorFormSchema, type InstructorInput } from "../schema";

const EMPTY_INSTRUCTOR: InstructorInput = {
    name: "",
    lastName: "",
    email: "",
    specialty: "",
    bio: "",
    photo: "",
    isActive: true,
};

const toUpdateInput = (instructor: Instructor): InstructorInput => ({
    id: instructor.id,
    name: instructor.name,
    lastName: instructor.lastName,
    email: instructor.email,
    specialty: instructor.specialty ?? "",
    bio: instructor.bio ?? "",
    photo: instructor.photo ?? "",
    isActive: instructor.isActive,
});

export const useInstructor = (instructor?: Instructor) => {
    const queryClient = useQueryClient();
    const [isOpenModal, setIsOpenModal] = useState(false);

    const createForm = useForm<InstructorInput>({
        resolver: zodResolver(instructorFormSchema),
        defaultValues: EMPTY_INSTRUCTOR,
    });

    const updateForm = useForm<InstructorInput>({
        resolver: zodResolver(instructorFormSchema),
        defaultValues: instructor ? toUpdateInput(instructor) : EMPTY_INSTRUCTOR,
    });

    useEffect(() => {
        // Guardar la firma refresca al profesor: lo que se esté editando no debe perderse.
        if (instructor) updateForm.reset(toUpdateInput(instructor), { keepDirtyValues: true });
    }, [instructor, updateForm]);

    const revalidate = () => queryClient.invalidateQueries({ queryKey: instructorsQueries.all });

    const createMutation = useMutation({
        mutationFn: createInstructor,
        mutationKey: ["create-instructor"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Error al registrar el profesor");
                return;
            }

            createForm.reset(EMPTY_INSTRUCTOR);
            toast.success(data.message);
            await revalidate();
            setIsOpenModal(false);
        },
    });

    const updateMutation = useMutation({
        mutationFn: updateInstructor,
        mutationKey: ["update-instructor"],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Error al actualizar el profesor");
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
        handleCreate: createForm.handleSubmit((values) => createMutation.mutate({ data: values })),
        handleUpdate: updateForm.handleSubmit((values) => updateMutation.mutate({ data: { ...values, id: instructor?.id ?? "" } })),
    };
};
