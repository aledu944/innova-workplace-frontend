import { createServerFn } from "@tanstack/react-start";

import apiClient from "#/shared/lib/api-client";
import { toClaimCode } from "../mappers/claim-code.mapper";
import type { ClaimCodesResponse } from "../types/claim-codes-response.interface";

export const getClaimCodes = createServerFn({ method: "GET" }).handler(async () => {
    const { data } = await apiClient.get<ClaimCodesResponse>("/claim-codes");
    return data.codes.map(toClaimCode);
});
