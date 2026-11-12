export interface PromotionCourse {
    courseId: string;
    title: string;
    /** Precio fijo en Bs que reemplaza al porcentaje (null = usa el %). */
    fixedBob: number | null;
    /** Precio fijo en USD que reemplaza al porcentaje (null = usa el %). */
    fixedUsd: number | null;
}

export interface Promotion {
    id: string;
    name: string;
    badgeText: string;
    startsAt: Date;
    endsAt: Date;
    isActive: boolean;
    appliesToAll: boolean;
    showBanner: boolean;
    percentBob: number;
    percentUsd: number;
    courses: PromotionCourse[];
}
