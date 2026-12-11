import type { Student } from "./student.entity";

export interface StudentEnrollment {
    id: string;
    enrolledAt: Date;
    finalPrice: number;
    currency: "BOB" | "USD";
    paymentMethod: string;
    course: {
        title: string;
        slug: string;
        level: string;
        coverImage: string | null;
    };
    certificateId: string | null;
}

export interface StudentDetail extends Student {
    enrollments: StudentEnrollment[];
}
