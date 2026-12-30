export interface Instructor {
    id: string;
    name: string;
    lastName: string;
    email: string;
    photo: string | null;
    bio: string | null;
    specialty: string | null;
    isActive: boolean;
    hasSignature: boolean;
    createdAt: Date;
}
