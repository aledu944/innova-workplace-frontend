export interface ClaimCode {
    code: string;
    expiresAt: Date;
    emailSent: boolean;
    locked: boolean;
    studentId: string;
    studentName: string;
    email: string;
    phone: string | null;
}
