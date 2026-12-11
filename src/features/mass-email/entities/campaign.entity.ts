import type { EmailTemplateKey } from "../constants/email-templates";

export interface EmailCampaign {
    id: string;
    subject: string;
    /** Clave de plantilla; `null` si el backend guarda una que este panel ya no conoce. */
    template: EmailTemplateKey | null;
    audienceLabel: string;
    totalRecipients: number;
    sentCount: number;
    failedCount: number;
    dryRun: boolean;
    sentBy: string;
    createdAt: Date;
}
