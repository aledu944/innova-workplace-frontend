/** Inscripción del destinatario que cumple el filtro (la más reciente primero). */
export interface RecipientCourse {
    id: string;
    title: string;
    slug: string;
    startDate: Date;
    enrolledAt: Date;
    certificateId: string | null;
}

export interface Recipient {
    id: string;
    name: string;
    lastName: string;
    email: string;
    courses: RecipientCourse[];
}
