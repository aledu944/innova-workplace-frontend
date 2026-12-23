import { Area, AreaChart, ResponsiveContainer } from "recharts";
import type { LucideIcon } from "lucide-react";

import type { MonthTotal } from "../types/dashboard-response.interface";
import { Card, CardContent } from "#/shared/components/ui/card";

interface Props {
    icon: LucideIcon;
    label: string;
    value: string;
    hint: string;
    /** Últimos meses; sin serie la tarjeta no dibuja línea. */
    trend?: MonthTotal[];
}

export const KpiCard = ({ icon: Icon, label, value, hint, trend }: Props) => (
    <Card className="gap-0 overflow-hidden py-0">
        <CardContent className="flex h-full flex-col gap-1 p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">{label}</p>
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary-bright">
                    <Icon className="size-4" aria-hidden />
                </span>
            </div>
            <div className="flex items-end justify-between gap-3">
                <p className="font-display text-4xl font-bold tabular-nums">{value}</p>
                {trend?.some((month) => month.total > 0) && (
                    // Decorativa: la cifra y el texto ya dicen lo importante.
                    <div className="h-10 w-24 shrink-0" aria-hidden>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trend} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
                                <Area dataKey="total" type="monotone" stroke="var(--chart-1)" strokeWidth={2} fill="var(--chart-1)" fillOpacity={0.15} isAnimationActive={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </div>
            <p className="text-xs text-muted-foreground">{hint}</p>
        </CardContent>
    </Card>
);
