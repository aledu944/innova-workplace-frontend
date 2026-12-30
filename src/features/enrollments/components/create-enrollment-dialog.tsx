import { Controller, FormProvider, useWatch } from "react-hook-form";

import { useEnrollment } from "../hooks/use-enrollment";
import { PriceFields } from "./price-fields";

import { StudentCombobox } from "#/features/students/components/student-combobox";
import { CourseCombobox } from "#/features/courses/components/course-combobox";

import { Button } from "#/shared/components/ui/button";
import { Spinner } from "#/shared/components/ui/spinner";
import { Field, FieldError, FieldLabel } from "#/shared/components/ui/field";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "#/shared/components/ui/dialog";

export const CreateEnrollmentDialog = () => {

    const { createForm, handleCreate, isCreating, isOpenModal, onOpenModalChange } = useEnrollment();
    const courseId = useWatch({ control: createForm.control, name: "courseId" });

    return (
        <Dialog open={isOpenModal} onOpenChange={onOpenModalChange}>
            <DialogTrigger asChild>
                <Button>+ Nueva inscripción</Button>
            </DialogTrigger>
            {/* Altura fija: el contenido cambia al elegir y el diálogo no debe moverse. */}
            <DialogContent className="flex h-[min(48rem,92dvh)] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
                <DialogHeader className="border-b p-6 pb-4">
                    <DialogTitle>Crear inscripción</DialogTitle>
                    <DialogDescription>
                        Inscribe a un estudiante en un curso y registra cuánto pagó y cómo.
                    </DialogDescription>
                </DialogHeader>
                <FormProvider {...createForm}>
                <form onSubmit={handleCreate} className="flex min-h-0 flex-1 flex-col">
                    <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-6">
                    <Controller
                        name="studentId"
                        control={createForm.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Estudiante <span className="text-destructive">*</span>
                                </FieldLabel>
                                <StudentCombobox
                                    id={field.name}
                                    value={field.value}
                                    onValueChange={field.onChange}
                                    invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="courseId"
                        control={createForm.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>
                                    Curso <span className="text-destructive">*</span>
                                </FieldLabel>
                                <CourseCombobox
                                    id={field.name}
                                    value={field.value}
                                    onValueChange={field.onChange}
                                    invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />

                    <PriceFields courseId={courseId} />

                    </div>

                    <div className="flex justify-end border-t px-6 py-4">
                        <Button type="submit" disabled={isCreating} className="w-full lg:w-fit">
                            {isCreating ? (
                                <>
                                    <Spinner className="size-5" />
                                    <span>Creando...</span>
                                </>
                            ) : (
                                <span>Crear inscripción</span>
                            )}
                        </Button>
                    </div>
                </form>
                </FormProvider>
            </DialogContent>
        </Dialog>
    );
};
