import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { coursesQueries } from "#/features/courses/queries/courses.queries";
import { promotionsQueries } from "#/features/promotions/queries/promotions.queries";

/**
 * Cursos y promociones que alimentan las plantillas (precios, fechas, slug).
 * Mismo listado que usa el formulario de promociones (hasta 100).
 */
export const useEmailSources = () => {
    const courses = useQuery({ ...coursesQueries.list({ limit: 100 }), staleTime: 60_000 });
    const promotions = useQuery({ ...promotionsQueries.list({ limit: 100 }), staleTime: 60_000 });

    return useMemo(() => {
        const courseList = courses.data?.courses ?? [];
        const now = Date.now();
        // Primero las vigentes (activas y dentro de fechas), luego el resto.
        const promotionList = [...(promotions.data?.promotions ?? [])].sort((a, b) => {
            const live = (promotion: typeof a) =>
                promotion.isActive && promotion.startsAt.getTime() <= now && promotion.endsAt.getTime() >= now ? 0 : 1;
            return live(a) - live(b) || b.startsAt.getTime() - a.startsAt.getTime();
        });

        return {
            courses: courseList,
            promotions: promotionList,
            findCourse: (id: string) => courseList.find((course) => course.id === id) ?? null,
            findPromotion: (id: string) => promotionList.find((promotion) => promotion.id === id) ?? null,
            isLoading: courses.isLoading || promotions.isLoading,
        };
    }, [courses.data, courses.isLoading, promotions.data, promotions.isLoading]);
};
