export interface RecipientCourseResponse {
    id: string;
    title: string;
    slug: string;
    startDate: string;
    enrolledAt: string;
    certificateId: string | null;
}

export interface RecipientResponse {
    id: string;
    name: string;
    lastName: string;
    email: string;
    courses: RecipientCourseResponse[];
}

/** GET /mass-email/recipients/count */
export interface RecipientsCountResponse {
    total: number;
    sample: RecipientResponse[];
}

/** GET /mass-email/recipients (paginado por cursor) */
export interface RecipientsPageResponse {
    recipients: RecipientResponse[];
    nextCursor: string | null;
}
