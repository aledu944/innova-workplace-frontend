import type { Student } from "../entities/student.entity";
import type { StudentResponse } from "../types/get-students-response.interface";
import type { GetStudentResponse } from "../types/get-student-response.interface";
import type { StudentDetail } from "../entities/student-detail.entity";


export class StudentMapper {


    static fromResponseToEntity(response: StudentResponse): Student {
        return {
            id: response.id,
            name: response.name,
            email: response.email,
            lastName: response.lastName,
            nationality: response.nationality,
            phone: response.phone,
            documentType: response.documentType,
            documentNumber: response.documentNumber,
            createdAt: response.createdAt,
            updatedAt: response.updatedAt,
        }
    }

}
export class StudentDetailMapper {
    static fromResponseToEntity(response: GetStudentResponse): StudentDetail {
        return {
            ...StudentMapper.fromResponseToEntity(response),
            enrollments: response.enrollments.map((enrollment) => ({
                id: enrollment.id,
                enrolledAt: new Date(enrollment.enrolledAt),
                finalPrice: Number(enrollment.finalPrice),
                currency: enrollment.currency,
                paymentMethod: enrollment.paymentMethod,
                course: enrollment.course,
                certificateId: enrollment.certificate?.id ?? null,
            })),
        };
    }
}
