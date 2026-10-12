"use client";

import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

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

/** Mutación que avisa con toast y recarga el loader de la ruta. */
const useAction = <TInput>(
    mutationFn: (options: { data: TInput }) => Promise<ActionResult>,
    mutationKey: string,
    onDone?: () => void,
) => {
    const router = useRouter();

    return useMutation({
        mutationFn,
        mutationKey: [mutationKey],
        onSuccess: async ({ data, error }) => {
            if (error || !data) {
                toast.error(error ?? "Ocurrió un error inesperado");
                return;
            }

            toast.success(data.message);
            await router.invalidate();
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

    const saveResources = useAction(updateResources, "update-course-resources");
    const addSection = useAction(createSection, "create-course-section");
    const renameSection = useAction(updateSection, "update-course-section");
    const removeSection = useAction(deleteSection, "delete-course-section");
    const moveSections = useAction(reorderSections, "reorder-course-sections");
    const addLesson = useAction(createLesson, "create-course-lesson");
    const editLesson = useAction(updateLesson, "update-course-lesson");
    const removeLesson = useAction(deleteLesson, "delete-course-lesson");
    const moveLessons = useAction(reorderLessons, "reorder-course-lessons");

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
