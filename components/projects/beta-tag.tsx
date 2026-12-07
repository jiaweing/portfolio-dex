import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

/** A project still in beta, from its "Beta" badge in the project file */
export const isBeta = (project: Pick<Project, "badges">) =>
  project.badges?.some((badge) => badge.name.toLowerCase() === "beta") ?? false;

// A small filled "Beta" tag that sits beside a project's name
export function BetaTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full bg-amber-300 px-1.5 font-bold text-[9px] text-amber-950 uppercase leading-[1.6] tracking-[0.08em]",
        className
      )}
      data-slot="beta-tag"
    >
      Beta
    </span>
  );
}
