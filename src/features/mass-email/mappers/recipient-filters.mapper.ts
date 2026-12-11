import type { RecipientFiltersFormValues, RecipientFiltersQuery } from "../schemas/recipient-filters.schema";

/** `YYYY-MM-DD` del navegador → ISO al inicio o al final de ese día local. */
const dayBoundary = (value: string, edge: "start" | "end") => {
    if (!value) return undefined;
    const date = new Date(`${value}T${edge === "start" ? "00:00:00.000" : "23:59:59.999"}`);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

export class RecipientFiltersMapper {
    /** Solo viajan los filtros que aplican a la audiencia elegida. */
    static fromFormValuesToQuery(values: RecipientFiltersFormValues): RecipientFiltersQuery {
        if (values.audience === "NO_ENROLLMENTS") return { audience: "NO_ENROLLMENTS" };

        return {
            audience: values.audience,
            courseIds: values.audience === "COURSES" ? values.courseIds : undefined,
            certificate: values.certificate === "ANY" ? undefined : values.certificate,
            enrolledFrom: dayBoundary(values.enrolledFrom, "start"),
            enrolledTo: dayBoundary(values.enrolledTo, "end"),
            inactiveSince: values.audience === "INACTIVE" ? dayBoundary(values.inactiveSince, "start") : undefined,
        };
    }
}
