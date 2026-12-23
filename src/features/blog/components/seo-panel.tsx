import { CheckIcon, CircleAlertIcon, XIcon } from "lucide-react";

import type { BlogPostInput } from "../schema";
import { checkSeo, searchSnippet } from "../utils/seo-check";
import { Card, CardContent } from "#/shared/components/ui/card";
import { cn } from "#/shared/lib/utils";

export const SeoPanel = ({ values }: { values: BlogPostInput }) => {
    const checks = checkSeo(values);
    const snippet = searchSnippet(values);
    const passed = checks.filter((check) => check.ok).length;
    const blocking = checks.filter((check) => check.required && !check.ok).length;
    const sorted = [...checks].sort((a, b) => Number(a.ok) - Number(b.ok) || Number(b.required) - Number(a.required));

    return (
        <>
            <Card className="gap-0 py-0">
                <CardContent className="space-y-3 p-5">
                    <h2 className="text-base font-semibold">Así se verá</h2>
                    <div className="rounded-lg border bg-raised p-3">
                        <p className="truncate text-xs text-muted-foreground">innova-code.dev › blog › {snippet.slug || "…"}</p>
                        <p className="line-clamp-1 text-base text-primary-bright">{snippet.title || "Título del artículo"}</p>
                        <p className="line-clamp-2 text-sm text-muted-foreground">{snippet.description || "El extracto aparecerá aquí."}</p>
                    </div>
                    <div className="overflow-hidden rounded-lg border bg-raised">
                        {values.coverUrl ? (
                            <img src={values.coverUrl} alt="" className="aspect-[1.91/1] w-full object-cover" />
                        ) : (
                            <div className="flex aspect-[1.91/1] items-center justify-center text-sm text-muted-foreground">Sin portada</div>
                        )}
                        <div className="p-3">
                            <p className="line-clamp-1 text-sm font-medium">{snippet.title || "Título del artículo"}</p>
                            <p className="text-xs text-muted-foreground">Vista al compartir en redes</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="gap-0 py-0">
                <CardContent className="space-y-3 p-5">
                    <div className="flex items-baseline justify-between gap-3">
                        <h2 className="text-base font-semibold">Revisión SEO</h2>
                        <span className="text-sm tabular-nums text-muted-foreground">
                            {passed} de {checks.length}
                        </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                        <div className={cn("h-full rounded-full transition-all", blocking ? "bg-destructive" : "bg-primary")} style={{ width: `${(passed / checks.length) * 100}%` }} />
                    </div>
                    <p className="text-sm text-muted-foreground" aria-live="polite">
                        {blocking ? `Faltan ${blocking} ${blocking === 1 ? "cosa" : "cosas"} para poder publicar.` : "Listo para publicar."}
                    </p>
                    <ul className="space-y-2 text-sm">
                        {sorted.map((check) => {
                            const Icon = check.ok ? CheckIcon : check.required ? XIcon : CircleAlertIcon;
                            return (
                                <li key={check.id} className="flex items-start gap-2">
                                    <Icon
                                        className={cn("mt-0.5 size-4 shrink-0", check.ok ? "text-emerald-400" : check.required ? "text-destructive" : "text-amber-400")}
                                        aria-hidden
                                    />
                                    <span className={cn(check.ok && "text-muted-foreground")}>
                                        <span className="sr-only">{check.ok ? "Cumplido: " : check.required ? "Obligatorio: " : "Recomendado: "}</span>
                                        {check.label}
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </CardContent>
            </Card>
        </>
    );
};
