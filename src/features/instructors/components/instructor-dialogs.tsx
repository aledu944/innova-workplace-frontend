"use client";

import { PencilIcon } from "lucide-react";

import type { Instructor } from "../entities/instructor.entity";
import { useInstructor } from "../hooks/use-instructor";
import { InstructorForm } from "./instructor-form";
import { SignatureField } from "./signature-field";

import { Button } from "#/shared/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "#/shared/components/ui/dialog";

export const CreateInstructorDialog = () => {
    const { createForm, handleCreate, isCreating, isOpenModal, onOpenModalChange } = useInstructor();

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button>+ Nuevo profesor</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Registra un profesor</DialogTitle>
                    <DialogDescription>Podrás asignarlo a cursos desde el formulario del curso.</DialogDescription>
                </DialogHeader>
                <InstructorForm form={createForm} onSubmit={handleCreate} isSubmitting={isCreating} submitLabel="Crear profesor" />
            </DialogContent>
        </Dialog>
    );
};

export const EditInstructorDialog = ({ instructor }: { instructor: Instructor }) => {
    const { updateForm, handleUpdate, isUpdating, isOpenModal, onOpenModalChange } = useInstructor(instructor);

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button size="icon" variant="ghost" aria-label={`Editar a ${instructor.name} ${instructor.lastName}`}>
                    <PencilIcon className="size-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar profesor</DialogTitle>
                    <DialogDescription>
                        {instructor.name} {instructor.lastName}
                    </DialogDescription>
                </DialogHeader>
                <InstructorForm form={updateForm} onSubmit={handleUpdate} isSubmitting={isUpdating} submitLabel="Guardar cambios">
                    <SignatureField instructor={instructor} />
                </InstructorForm>
            </DialogContent>
        </Dialog>
    );
};
