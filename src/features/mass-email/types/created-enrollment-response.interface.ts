/** POST /enrollments: la inscripción creada con estudiante y curso incluidos. */
export interface CreatedEnrollmentResponse {
    id: string;
    student?: {
        id: string;
        name: string;
        lastName: string;
        email: string;
    };
    course?: {
        id: string;
        title: string;
        slug: string;
        startDate: string;
    };
}
