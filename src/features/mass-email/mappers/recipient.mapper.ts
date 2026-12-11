import type { Recipient } from "../entities/recipient.entity";
import type { RecipientResponse } from "../types/recipients-response.interface";

export class RecipientMapper {
    static fromResponseToEntity(response: RecipientResponse): Recipient {
        return {
            id: response.id,
            name: response.name.trim(),
            lastName: response.lastName.trim(),
            email: response.email,
            courses: response.courses.map((course) => ({
                id: course.id,
                title: course.title,
                slug: course.slug,
                startDate: new Date(course.startDate),
                enrolledAt: new Date(course.enrolledAt),
                certificateId: course.certificateId,
            })),
        };
    }
}
