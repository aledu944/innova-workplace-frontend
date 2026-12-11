import type { ReactNode } from "react";

interface Props {
    step: number;
    title: string;
    description: string;
    aside?: ReactNode;
    children: ReactNode;
}

/** Paso del flujo de envío. El número es real: el orden importa (a quién → qué plantilla → qué dice). */
export const StepSection = ({ step, title, description, aside, children }: Props) => (
    <section className="relative rounded-2xl border bg-card/60 p-6" aria-labelledby={`step-${step}`}>
        <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
                <span
                    aria-hidden
                    className="grid size-9 shrink-0 place-content-center rounded-full border border-primary/40 bg-primary/10 font-mono text-sm font-semibold text-primary"
                >
                    {step}
                </span>
                <div>
                    <h2 id={`step-${step}`} className="text-lg font-semibold">
                        {title}
                    </h2>
                    <p className="text-sm text-muted-foreground">{description}</p>
                </div>
            </div>
            {aside}
        </header>
        {children}
    </section>
);
