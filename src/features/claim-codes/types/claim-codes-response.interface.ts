/** GET /claim-codes del backend. */
export interface ClaimCodesResponse {
    codes: {
        code: string;
        expiresAt: string;
        emailSent: boolean;
        locked: boolean;
        student: { id: string; name: string; lastName: string; email: string; phone: string | null };
    }[];
}
