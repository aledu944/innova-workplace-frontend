import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import apiClient from "#/shared/lib/api-client";
import type { CertificateSigner } from "../entities/certificate.entity";

export const getCertificateSigners = createServerFn({ method: "GET" })
    .validator(z.uuid("Inscripción inválida"))
    .handler(async ({ data: enrollmentId }) => {
        const { data } = await apiClient.get<CertificateSigner[]>(`/certificates/signers/${enrollmentId}`);
        return data;
    });
