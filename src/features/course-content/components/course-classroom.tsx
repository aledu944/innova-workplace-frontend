"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";

import type { CourseContent, CourseLesson, CourseSection } from "../entities/course-content.entity";
import { moveId, useCourseContent } from "../hooks/use-course-content";
import type { LessonInput } from "../schema";
import { ConfirmDeleteDialog } from "./confirm-delete-dialog";
import { CourseResourcesForm } from "./course-resources-form";
import { LessonDialog } from "./lesson-dialog";
import { SectionCard } from "./section-card";

import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";

interface Props {
    content: CourseContent;
}

type LessonDialogState = { sectionId: string; lesson?: CourseLesson } | null;
type DeleteState = { type: "section"; section: CourseSection } | { type: "lesson"; lesson: CourseLesson } | null;

export const CourseClassroom = ({ content }: Props) => {
    const classroom = useCourseContent(content);
    const [newSection, setNewSection] = useState("");
    const [lessonDialog, setLessonDialog] = useState<LessonDialogState>(null);
    const [toDelete, setToDelete] = useState<DeleteState>(null);

    const handleAddSection = async () => {
        if (!newSection.trim()) return;
        await classroom.addSection.mutateAsync({ data: { courseId: content.id, title: newSection.trim() } });
        setNewSection("");
    };

    const handleSubmitLesson = async (values: LessonInput) => {
        if (!lessonDialog) return;

        if (lessonDialog.lesson) {
            await classroom.editLesson.mutateAsync({ data: { id: lessonDialog.lesson.id, ...values } });
        } else {
            await classroom.addLesson.mutateAsync({ data: { sectionId: lessonDialog.sectionId, ...values } });
        }
        setLessonDialog(null);
    };

    const handleConfirmDelete = async () => {
        if (!toDelete) return;

        if (toDelete.type === "section") {
            await classroom.removeSection.mutateAsync({ data: { id: toDelete.section.id } });
        } else {
            await classroom.removeLesson.mutateAsync({ data: { id: toDelete.lesson.id } });
        }
        setToDelete(null);
    };

    const moveSection = (index: number, direction: -1 | 1) => {
        const ids = moveId(content.sections.map((s) => s.id), index, direction);
        if (ids) classroom.moveSections.mutate({ data: { courseId: content.id, ids } });
    };

    const moveLesson = (section: CourseSection, index: number, direction: -1 | 1) => {
        const ids = moveId(section.lessons.map((l) => l.id), index, direction);
        if (ids) classroom.moveLessons.mutate({ data: { sectionId: section.id, ids } });
    };

    return (
        <div className="space-y-6">
            <CourseResourcesForm
                form={classroom.resourcesForm}
                onSubmit={classroom.handleSaveResources}
                isSubmitting={classroom.isSavingResources}
            />

            <div className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold">Secciones y clases</h2>
                    <p className="text-sm text-muted-foreground">
                        Organiza las clases del curso: pregrabadas, en vivo y sus grabaciones (YouTube no listado).
                    </p>
                </div>

                {content.sections.map((section, index) => (
                    <SectionCard
                        key={section.id}
                        section={section}
                        index={index}
                        total={content.sections.length}
                        onRename={(title) => classroom.renameSection.mutateAsync({ data: { id: section.id, title } })}
                        onMove={(direction) => moveSection(index, direction)}
                        onDelete={() => setToDelete({ type: "section", section })}
                        onAddLesson={() => setLessonDialog({ sectionId: section.id })}
                        onEditLesson={(lesson) => setLessonDialog({ sectionId: section.id, lesson })}
                        onMoveLesson={(lessonIndex, direction) => moveLesson(section, lessonIndex, direction)}
                        onDeleteLesson={(lesson) => setToDelete({ type: "lesson", lesson })}
                    />
                ))}

                <Card>
                    <CardContent className="flex flex-wrap items-center gap-3">
                        <Input
                            value={newSection}
                            onChange={(e) => setNewSection(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleAddSection()}
                            aria-label="Título de la nueva sección"
                            placeholder="Título de la nueva sección"
                            className="max-w-sm"
                        />
                        <Button onClick={handleAddSection} disabled={classroom.addSection.isPending || !newSection.trim()}>
                            {classroom.addSection.isPending ? <Spinner /> : <PlusIcon className="size-4" />}
                            Agregar sección
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <LessonDialog
                open={lessonDialog !== null}
                lesson={lessonDialog?.lesson}
                isPending={classroom.addLesson.isPending || classroom.editLesson.isPending}
                onSubmit={handleSubmitLesson}
                onOpenChange={(open) => !open && setLessonDialog(null)}
            />

            <ConfirmDeleteDialog
                open={toDelete !== null}
                title={toDelete?.type === "section" ? "Eliminar sección" : "Eliminar clase"}
                description={
                    toDelete?.type === "section"
                        ? `Se eliminará "${toDelete.section.title}" junto con sus ${toDelete.section.lessons.length} clases. Esta acción no se puede deshacer.`
                        : `Se eliminará la clase "${toDelete?.lesson.title}". Esta acción no se puede deshacer.`
                }
                isPending={classroom.removeSection.isPending || classroom.removeLesson.isPending}
                onConfirm={handleConfirmDelete}
                onOpenChange={(open) => !open && setToDelete(null)}
            />
        </div>
    );
};
