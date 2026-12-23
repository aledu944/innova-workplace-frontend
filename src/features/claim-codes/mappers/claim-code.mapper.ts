import type { ClaimCode } from "../entities/claim-code.entity";
import type { ClaimCodesResponse } from "../types/claim-codes-response.interface";

export const toClaimCode = ({ student, ...item }: ClaimCodesResponse["codes"][number]): ClaimCode => ({
    code: item.code,
    expiresAt: new Date(item.expiresAt),
    emailSent: item.emailSent,
    locked: item.locked,
    studentId: student.id,
    studentName: `${student.name} ${student.lastName}`.trim(),
    email: student.email,
    phone: student.phone,
});
