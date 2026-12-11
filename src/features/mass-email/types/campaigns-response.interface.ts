import type { PaginatedResponse } from "#/shared/types/pagination";

export interface CampaignResponse {
    id: string;
    subject: string;
    template: string;
    filters: {
        audience?: string;
        courseIds?: string[];
        certificate?: string;
        enrolledFrom?: string;
        enrolledTo?: string;
        inactiveSince?: string;
    };
    totalRecipients: number;
    sentCount: number;
    failedCount: number;
    dryRun: boolean;
    sentBy: string;
    createdAt: string;
}

export type GetCampaignsResponse = PaginatedResponse<CampaignResponse, "campaigns">;
