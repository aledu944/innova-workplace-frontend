import { createServerFn } from "@tanstack/react-start";

import { getMassEmailConfig } from "./mass-email-config.server";

/** Lo que la vista previa necesita saber del servidor: URL del portal, remitente y modo prueba. */
export const getMassEmailSettings = createServerFn({ method: "GET" }).handler(async () => {
    const { portalUrl, from, dryRun } = getMassEmailConfig();
    return { portalUrl, from, dryRun };
});
