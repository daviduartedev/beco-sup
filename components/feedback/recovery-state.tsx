import type { ReactNode } from "react";
import { LifeBuoyIcon } from "lucide-react";

export function RecoveryState({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <div className="flex flex-col items-start gap-4 rounded-xl border border-border bg-card p-6 shadow-card md:p-10">
    <span className="grid size-12 place-items-center rounded-lg bg-secondary"><LifeBuoyIcon aria-hidden className="size-6" /></span>
    <h1 className="font-headline text-2xl md:text-3xl">{title}</h1>
    <p className="max-w-prose text-sm leading-relaxed text-muted-foreground md:text-base">{description}</p>
    <div className="flex flex-wrap gap-3">{children}</div>
  </div>;
}
