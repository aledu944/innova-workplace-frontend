"use client";

import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { courseContentQueries } from "../queries/course-content.queries";
import type { CourseContent } from "../entities/course-content.entity";
import { resourcesSchema, type ResourcesInput } from "../schema";
import { createLesson, deleteLesson, reorderLessons, updateLesson } from "../server/lesson-actions";
import { createSection, deleteSection, reorderSections, updateSection } from "../server/section-actions";
import { updateResources } from "../server/update-resources";

interface ActionResult {
    data: { message: string } | null;
    error: string | null;
}

const resourcesResolver = zodResolver(resourcesSchema) as Resolver<ResourcesInput, unknown, ResourcesInput>;

const toResourcesInput = (content: CourseContent): ResourcesInput => ({
    repositoryUrl: content.repositoryUrl ?? "",
    slidesUrl: content.slidesUrl ?? "",
    docs: content.docs.map(({ label, url }) => ({ label, url })),
});

/** Mueve el elemento `index` una posición (-1 arriba, +1 abajo) y devuelve los ids nuevos, o null si no se puede. */
export const moveId = (ids: string[], index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= ids.length) return null;

    const next = [...ids];
    [next[index], next[target]] = [next[target], next[index]];
    return next;
};

/** Mutación que avisa con toast e invalida solo el contenido del curso. */
const useAction = <TInput>(
    courseId: string,
    mutationFn: (options: { data: TInput }) => Promise<ActionResult>,
    mutationKey: string,
    onDone?: () => void,
) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn,
        mutationKey: [mutationKey],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Ocurrió un error inesperado");
                return;
            }

            toast.success(data.message);
            await queryClient.invalidateQueries(courseContentQueries.detail(courseId));
            onDone?.();
        },
    });
};

export const useCourseContent = (content: CourseContent) => {
    const resourcesForm = useForm<ResourcesInput, unknown, ResourcesInput>({
        resolver: resourcesResolver,
        defaultValues: toResourcesInput(content),
    });

    useEffect(() => {
        resourcesForm.reset(toResourcesInput(content));
    }, [content, resourcesForm]);

    const saveResources = useAction(content.id, updateResources, "update-course-resources");
    const addSection = useAction(content.id, createSection, "create-course-section");
    const renameSection = useAction(content.id, updateSection, "update-course-section");
    const removeSection = useAction(content.id, deleteSection, "delete-course-section");
    const moveSections = useAction(content.id, reorderSections, "reorder-course-sections");
    const addLesson = useAction(content.id, createLesson, "create-course-lesson");
    const editLesson = useAction(content.id, updateLesson, "update-course-lesson");
    const removeLesson = useAction(content.id, deleteLesson, "delete-course-lesson");
    const moveLessons = useAction(content.id, reorderLessons, "reorder-course-lessons");

    const handleSaveResources = resourcesForm.handleSubmit((values) =>
        saveResources.mutateAsync({ data: { ...values, courseId: content.id } }),
    );

    return {
        resourcesForm,
        handleSaveResources,
        isSavingResources: saveResources.isPending,

        addSection,
        renameSection,
        removeSection,
        moveSections,
        addLesson,
        editLesson,
        removeLesson,
        moveLessons,
    };
};
