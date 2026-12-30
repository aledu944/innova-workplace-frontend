import type { Enrollment } from "../entities/enrollment.entity";
import type { EnrollmentResponse } from "../types/enrollment.interface";



export class EnrollmentMapper {
    
    static fromResponseToEntity(response: EnrollmentResponse): Enrollment {
        return {
            id: response.id,
            enrolledAt: new Date(response.enrolledAt),
            originalPrice: response.originalPrice,
            discountAmount: response.discountAmount,
            finalPrice: response.finalPrice,
            currency: response.currency,
            promotion: response.promotion ?? null,
            paymentMethod: response.paymentMethod,
            priceMode: response.priceMode,
            priceNote: response.priceNote,
            student: {
                id: response.student.id,
                email: response.student.email,
                name: response.student.name,
                lastName: response.student.lastName,
            },
            course: {
                id: response.course.id,
                title: response.course.title,
                slug: response.course.slug,
            },
            certificate: response.certificate ? {
                id: response.certificate.id,
                type: response.certificate.type,
                instructorId: response.certificate.instructorId,
            } : null,
        }
    }
    
}