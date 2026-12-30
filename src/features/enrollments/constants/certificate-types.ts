import type { CertificateType } from "../entities/certificate.entity";

export const CERTIFICATE_TYPES: { value: CertificateType; label: string; description: string }[] = [
    { value: "APPROVAL", label: "Aprobación", description: "El certificado dirá que aprobó el curso." },
    { value: "PARTICIPATION", label: "Participación", description: "El certificado dirá que participó en el curso." },
];

export const getCertificateTypeLabel = (type: CertificateType) =>
    CERTIFICATE_TYPES.find(({ value }) => value === type)?.label ?? type;
