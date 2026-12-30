import type { CertificateType } from "../entities/certificate.entity";

export interface EnrollmentResponse {
    id: string;
    enrolledAt: Date;
    originalPrice: string;
    discountAmount: string;
    finalPrice: string;
    currency: "BOB" | "USD";
    paymentMethod: string;
    priceMode: "AUTO" | "PROMOTION" | "MANUAL";
    priceNote: string | null;
    createdAt: Date;
    student: {
        id: string;
        email: string;
        name: string;
        lastName?: string;
    };
    course: {
        id: string;
        title: string;
        slug: string;
    };
    promotion: {
        id: string;
        name: string;
    } | null;
    certificate: {
        id: string;
        type: CertificateType;
        /** Docente que firma junto al director. */
        instructorId: string | null;
    } | null;
}