import Link from "next/link";
import type { CSSProperties } from "react";
import { BetaTag, isBeta } from "@/components/projects/beta-tag";
import { ICON_SHADOW } from "@/components/projects/icon-shadow";
import { ProjectIcon } from "@/components/projects/project-icon";
import type { Project } from "@/lib/content";

const tileStyle = {
  boxShadow: ICON_SHADOW,
  WebkitUserDrag: "none",
} as CSSProperties;

// A venture as a plain app icon with its name under it, for ventures that
// have no photo of their landing page. The Y2K style prints it with a hard
// shadow (see venture-card.css).
// scroll={false}: the project opens as a popup over this page, so the page
// stays where it was. Next would otherwise scroll to the popup, which it
// skips for being fixed, and land on whatever follows it: the footer.
export function AppIconTile({ project }: { project: Project }) {
  return (
    <Link
      className="ait relative block w-full transition-transform duration-150 hover:scale-105 active:scale-95 motion-reduce:transition-none"
      draggable={false}
      href={`/projects/${project.slug}`}
      scroll={false}
    >
      <div
        className="ait-icon relative aspect-square w-full select-none overflow-hidden rounded-[22%]"
        style={tileStyle}
      >
        <ProjectIcon project={project} sizes="72px" />
        {isBeta(project) && (
          <BetaTag className="absolute right-1 bottom-1 text-[8px]" />
        )}
      </div>
      <p className="ait-name mt-1 w-full select-none truncate text-center font-medium text-[11px] text-foreground/80 leading-tight">
        {project.title}
      </p>
    </Link>
  );
}
