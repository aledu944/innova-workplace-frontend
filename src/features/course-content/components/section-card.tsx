"use client";

import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, PencilIcon, PlusIcon, Trash2Icon, VideoIcon, XIcon } from "lucide-react";

import type { CourseLesson, CourseSection } from "../entities/course-content.entity";
import { SectionTitleForm } from "./section-title-form";

import { Badge } from "#/shared/components/ui/badge";
import { Button } from "#/shared/components/ui/button";
import { Card, CardContent } from "#/shared/components/ui/card";

interface Props {
    section: CourseSection;
    index: number;
    total: number;
    onRename: (title: string) => Promise<unknown>;
    onMove: (direction: -1 | 1) => void;
    onDelete: () => void;
    onAddLesson: () => void;
    onEditLesson: (lesson: CourseLesson) => void;
    onMoveLesson: (lessonIndex: number, direction: -1 | 1) => void;
    onDeleteLesson: (lesson: CourseLesson) => void;
}

export const SectionCard = ({
    section,
    index,
    total,
    onRename,
    onMove,
    onDelete,
    onAddLesson,
    onEditLesson,
    onMoveLesson,
    onDeleteLesson,
}: Props) => {
    const [isRenaming, setIsRenaming] = useState(false);

    return (
        <Card>
            <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                    {isRenaming ? (
                        <SectionTitleForm
                            label="Título de la sección"
                            defaultTitle={section.title}
                            autoFocus
                            onSubmit={async ({ title }) => {
                                await onRename(title);
                                setIsRenaming(false);
                            }}
                        >
                            {({ isSubmitting }) => (
                                <>
                                    <Button size="icon" variant="ghost" type="submit" aria-label="Guardar título" disabled={isSubmitting}>
                                        <CheckIcon className="size-4" />
                                    </Button>
                                    <Button size="icon" variant="ghost" type="button" aria-label="Cancelar" onClick={() => setIsRenaming(false)}>
                                        <XIcon className="size-4" />
                                    </Button>
                                </>
                            )}
                        </SectionTitleForm>
                    ) : (
                        <>
                            <h3 className="text-base font-semibold">
                                {index + 1}. {section.title}
                            </h3>
                            <Button size="icon" variant="ghost" aria-label="Renombrar sección" onClick={() => setIsRenaming(true)}>
                                <PencilIcon className="size-4" />
                            </Button>
                        </>
                    )}

                    <div className="ml-auto flex items-center gap-1">
                        <Button size="icon" variant="ghost" aria-label="Subir sección" disabled={index === 0} onClick={() => onMove(-1)}>
                            <ArrowUpIcon className="size-4" />
                        </Button>
                        <Button size="icon" variant="ghost" aria-label="Bajar sección" disabled={index === total - 1} onClick={() => onMove(1)}>
                            <ArrowDownIcon className="size-4" />
                        </Button>
                        <Button size="icon" variant="ghost" aria-label="Eliminar sección" onClick={onDelete}>
                            <Trash2Icon className="size-4" />
                        </Button>
                    </div>
                </div>

                <ul className="divide-y rounded-lg border">
                    {section.lessons.length === 0 && (
                        <li className="p-4 text-sm text-muted-foreground">Esta sección aún no tiene clases.</li>
                    )}

                    {section.lessons.map((lesson, lessonIndex) => (
                        <li key={lesson.id} className="flex flex-wrap items-center gap-3 p-3">
                            <VideoIcon className="size-4 shrink-0 text-primary" />
                            <span className="min-w-0 flex-1 truncate text-sm font-medium">{lesson.title}</span>
                            <Badge variant={lesson.videoUrl ? "success" : "secondary"}>
                                {lesson.videoUrl ? "Con video" : "Sin video"}
                            </Badge>
                            <div className="flex items-center gap-1">
                                <Button size="icon" variant="ghost" aria-label="Subir clase" disabled={lessonIndex === 0} onClick={() => onMoveLesson(lessonIndex, -1)}>
                                    <ArrowUpIcon className="size-4" />
                                </Button>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    aria-label="Bajar clase"
                                    disabled={lessonIndex === section.lessons.length - 1}
                                    onClick={() => onMoveLesson(lessonIndex, 1)}
                                >
                                    <ArrowDownIcon className="size-4" />
                                </Button>
                                <Button size="icon" variant="ghost" aria-label="Editar clase" onClick={() => onEditLesson(lesson)}>
                                    <PencilIcon className="size-4" />
                                </Button>
                                <Button size="icon" variant="ghost" aria-label="Eliminar clase" onClick={() => onDeleteLesson(lesson)}>
                                    <Trash2Icon className="size-4" />
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>

                <Button variant="outline" size="sm" onClick={onAddLesson}>
                    <PlusIcon className="size-4" />
                    Agregar clase
                </Button>
            </CardContent>
        </Card>
    );
};
