export type CertificateType = "APPROVAL" | "PARTICIPATION";

export interface CertificateSigner {
    id: string;
    name: string;
    /** DIRECTOR: es el director, cuya firma ya va en todos los certificados. */
    status: "AVAILABLE" | "NO_SIGNATURE" | "DIRECTOR";
}
