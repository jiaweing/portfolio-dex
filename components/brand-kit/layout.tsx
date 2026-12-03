import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { KIT } from "@/components/brand-kit/data";
import { cn } from "@/lib/utils";

export function Section({
  id,
  index,
  title,
  lede,
  children,
}: {
  id: string;
  index: number;
  title: string;
  lede: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-20 scroll-mt-24" id={id}>
      <p className="bk-hand text-muted-foreground text-xl">
        {String(index).padStart(2, "0")}
      </p>
      <h2 className="bk-display text-3xl text-foreground sm:text-4xl">
        {title}
      </h2>
      <p className="mt-2 max-w-xl text-muted-foreground leading-relaxed">
        {lede}
      </p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A filled tile: a sample on top, its name, a note and its files under it */
export function Tile({
  sample,
  name,
  note,
  children,
  className,
}: {
  sample: ReactNode;
  name: string;
  note?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col rounded-3xl bg-muted p-2", className)}>
      {sample}
      <div className="flex flex-1 flex-col gap-2 px-3 pt-3 pb-2">
        <div>
          <h3 className="font-semibold text-foreground text-sm">{name}</h3>
          {note && <p className="text-muted-foreground text-sm">{note}</p>}
        </div>
        {children && (
          <div className="mt-auto flex flex-wrap gap-1.5">{children}</div>
        )}
      </div>
    </div>
  );
}

export function Rule({ ok, children }: { ok: boolean; children: ReactNode }) {
  const Icon = ok ? Check : X;
  return (
    <p className="flex items-start gap-2 px-3 pt-3 pb-2 text-foreground text-sm">
      <span
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[oklch(0.2_0.02_62)]",
          ok ? "bg-[oklch(0.896_0.184_152.9)]" : "bg-[oklch(0.699_0.226_351.9)]"
        )}
      >
        <Icon aria-hidden="true" className="size-3" strokeWidth={3} />
      </span>
      <span>
        <span className="sr-only">{ok ? "Do: " : "Do not: "}</span>
        {children}
      </span>
    </p>
  );
}

export const SAMPLE = "bk-sample aspect-[16/10]";
export const WORDMARK_INK = `${KIT}/wordmark/jia-wei-ng-wordmark-ink.svg`;
export const WORDMARK_PAPER = `${KIT}/wordmark/jia-wei-ng-wordmark-paper.svg`;
export const TEXT_LINK =
  "font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground";
