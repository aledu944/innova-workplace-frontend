import { AUDIENCE_OPTIONS, type RecipientAudience } from "../constants/audiences";
import { EMAIL_TEMPLATE_KEYS, type EmailTemplateKey } from "../constants/email-templates";
import type { EmailCampaign } from "../entities/campaign.entity";
import type { CampaignResponse } from "../types/campaigns-response.interface";

const isTemplateKey = (value: string): value is EmailTemplateKey => EMAIL_TEMPLATE_KEYS.some((key) => key === value);

const isAudience = (value: string | undefined): value is RecipientAudience =>
    value !== undefined && Object.hasOwn(AUDIENCE_OPTIONS, value);

const describeAudience = (filters: CampaignResponse["filters"]) => {
    if (!isAudience(filters.audience)) return "Audiencia desconocida";
    const label = AUDIENCE_OPTIONS[filters.audience].label;
    const courses = filters.courseIds?.length ?? 0;
    return filters.audience === "COURSES" ? `${label} (${courses} ${courses === 1 ? "curso" : "cursos"})` : label;
};

export class CampaignMapper {
    static fromResponseToEntity(response: CampaignResponse): EmailCampaign {
        return {
            id: response.id,
            subject: response.subject,
            template: isTemplateKey(response.template) ? response.template : null,
            audienceLabel: describeAudience(response.filters ?? {}),
            totalRecipients: response.totalRecipients,
            sentCount: response.sentCount,
            failedCount: response.failedCount,
            dryRun: response.dryRun,
            sentBy: response.sentBy,
            createdAt: new Date(response.createdAt),
        };
    }
}
