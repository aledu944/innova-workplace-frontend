import { useId } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

import type { MonthTotal } from "../types/dashboard-response.interface";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "#/shared/components/ui/chart";
import { cn } from "#/shared/lib/utils";

const monthFormat = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat("es-ES", { ...options, timeZone: "UTC" });
    return (iso: string) => format.format(new Date(iso)).replace(".", "");
};
const shortMonth = monthFormat({ month: "short" });
const longMonth = monthFormat({ month: "long", year: "numeric" });

interface Props {
    data: MonthTotal[];
    label: string;
    formatValue?: (value: number) => string;
    className?: string;
}

/** Una sola serie por gráfica: el título la nombra, no hace falta leyenda. */
export const MonthlyAreaChart = ({ data, label, formatValue = (value) => value.toLocaleString("es-ES"), className }: Props) => {
    const gradientId = useId();
    const config = { total: { label, color: "var(--chart-1)" } } satisfies ChartConfig;

    return (
        <>
            <ChartContainer config={config} className={cn("aspect-auto w-full", className)}>
                <AreaChart data={data} margin={{ top: 8, left: 0, right: 12 }}>
                    <defs>
                        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--color-total)" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="var(--color-total)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="month" tickFormatter={shortMonth} tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={44} />
                    <ChartTooltip
                        content={
                            <ChartTooltipContent
                                labelFormatter={(_, payload) => longMonth(payload[0]?.payload.month)}
                                formatter={(value) => <span className="font-medium tabular-nums">{formatValue(Number(value))}</span>}
                            />
                        }
                    />
                    <Area dataKey="total" type="monotone" stroke="var(--color-total)" strokeWidth={2} fill={`url(#${gradientId})`} activeDot={{ r: 4 }} />
                </AreaChart>
            </ChartContainer>
            {/* La misma información para lectores de pantalla. */}
            <div className="sr-only">
            <table>
                <caption>{label}</caption>
                <tbody>
                    {data.map((entry) => (
                        <tr key={entry.month}>
                            <th scope="row">{longMonth(entry.month)}</th>
                            <td>{formatValue(entry.total)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            </div>
        </>
    );
};
