'use client';
import { PencilIcon } from 'lucide-react';

import { StudentForm } from './student-form';
import { useStudent } from '../hooks/use-student';
import type { Student } from '../entities/student.entity';

import { Button } from '#/shared/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '#/shared/components/ui/dialog';

export const EditStudentDialog = ({ student }: { student: Student }) => {
    const { updateForm, handleUpdate, isUpdating, isOpenModal, onOpenModalChange } = useStudent(student);

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <PencilIcon className="size-4" />
                    Editar datos
                </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Editar estudiante</DialogTitle>
                </DialogHeader>
                <StudentForm
                    form={updateForm}
                    onSubmit={handleUpdate}
                    isSubmitting={isUpdating}
                    submitLabel="Guardar cambios"
                />
            </DialogContent>
        </Dialog>
    );
};
