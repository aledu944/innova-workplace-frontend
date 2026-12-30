import type { Instructor } from "../entities/instructor.entity";
import type { InstructorResponse } from "../types/get-instructors-response.interface";

export class InstructorMapper {
    static fromResponseToEntity(response: InstructorResponse): Instructor {
        return {
            id: response.id,
            name: response.name,
            lastName: response.lastName,
            email: response.email,
            photo: response.photo,
            bio: response.bio,
            specialty: response.specialty,
            isActive: response.isActive,
            hasSignature: response.hasSignature,
            createdAt: new Date(response.createdAt),
        };
    }
}
