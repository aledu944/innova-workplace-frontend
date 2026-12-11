import type { StudentResponse } from "./get-students-response.interface";

export interface StudentEnrollmentResponse {
    id: string;
    enrolledAt: string;
    createdAt: string;
    originalPrice: string;
    discountAmount: string;
    finalPrice: string;
    currency: "BOB" | "USD";
    paymentMethod: string;
    course: {
        title: string;
        slug: string;
        level: string;
        coverImage: string | null;
    };
    certificate: { id: string } | null;
}

export type GetStudentResponse = StudentResponse & {
    enrollments: StudentEnrollmentResponse[];
};
