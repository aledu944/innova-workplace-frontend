"use client";

import { useEffect } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import MDEditor from "@uiw/react-md-editor/nohighlight";
import "@uiw/react-md-editor/markdown-editor.css";
import "@uiw/react-markdown-preview/markdown.css";

import type { CourseLesson } from "../entities/course-content.entity";
import { lessonSchema, type LessonInput } from "../schema";

import { Button } from "@/shared/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/shared/components/ui/field";
import { Input } from "@/shared/components/ui/input";
import { Spinner } from "@/shared/components/ui/spinner";
import { extractYoutubeId } from "@/shared/helpers/youtube";

const resolver = zodResolver(lessonSchema) as Resolver<LessonInput, unknown, LessonInput>;

const EMPTY_LESSON: LessonInput = { title: "", videoUrl: "", notes: "", resourceUrl: "" };

const toLessonInput = (lesson?: CourseLesson): LessonInput =>
    lesson
        ? {
              title: lesson.title,
              videoUrl: lesson.videoUrl ?? "",
              notes: lesson.notes ?? "",
              resourceUrl: lesson.resourceUrl ?? "",
          }
        : EMPTY_LESSON;

interface Props {
    open: boolean;
    /** Clase a editar; sin ella el diálogo crea una nueva. */
    lesson?: CourseLesson;
    isPending: boolean;
    onSubmit: (values: LessonInput) => Promise<void> | void;
    onOpenChange: (open: boolean) => void;
}

export const LessonDialog = ({ open, lesson, isPending, onSubmit, onOpenChange }: Props) => {
    const form = useForm<LessonInput, unknown, LessonInput>({ resolver, defaultValues: toLessonInput(lesson) });

    useEffect(() => {
        if (open) form.reset(toLessonInput(lesson));
    }, [open, lesson, form]);

    const youtubeId = extractYoutubeId(form.watch("videoUrl"));

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <DialogHeader>
                    <DialogTitle>{lesson ? "Editar clase" : "Nueva clase"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                    <Controller
                        name="title"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Título</FieldLabel>
                                <Input {...field} id={field.name} placeholder="Introducción a React" />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="videoUrl"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Video de YouTube</FieldLabel>
                                <Input {...field} id={field.name} placeholder="https://youtu.be/... (no listado, en vivo o grabación)" />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />

                    {youtubeId && (
                        <div className="aspect-video overflow-hidden rounded-lg border bg-muted">
                            <iframe
                                src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                                title="Vista previa del video"
                                className="h-full w-full"
                                allow="accelerometer; encrypted-media; picture-in-picture"
                                allowFullScreen
                            />
                        </div>
                    )}

                    <Controller
                        name="resourceUrl"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Enlace de apoyo</FieldLabel>
                                <Input {...field} id={field.name} placeholder="https://..." />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />

                    <Controller
                        name="notes"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name}>Notas (Markdown)</FieldLabel>
                                <div data-color-mode="dark">
                                    <MDEditor
                                        value={field.value}
                                        onChange={(value) => field.onChange(value ?? "")}
                                        className="course-md-editor"
                                        height={280}
                                        preview="live"
                                        textareaProps={{ id: field.name, placeholder: "Apuntes de la clase" }}
                                    />
                                </div>
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                            </Field>
                        )}
                    />

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending && <Spinner />}
                            {lesson ? "Guardar cambios" : "Crear clase"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
