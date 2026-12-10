import Image from "next/image";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

interface ProjectCoverProps {
  project: Pick<Project, "title" | "cover" | "coverDark">;
  className?: string;
  sizes: string;
  isEager?: boolean;
}

// A project's cover filling its box. When the site has a dark mode photo, the
// two swap with the theme through CSS, so nothing flashes on load.
export function ProjectCover({
  project,
  className,
  sizes,
  isEager,
}: ProjectCoverProps) {
  if (!project.cover) return null;
  const shared = {
    alt: project.title,
    fill: true,
    loading: isEager ? ("eager" as const) : ("lazy" as const),
    sizes,
    unoptimized: true,
  };
  return (
    <>
      <Image
        {...shared}
        className={cn(className, project.coverDark && "dark:hidden")}
        src={project.cover}
      />
      {project.coverDark && (
        <Image
          {...shared}
          className={cn(className, "hidden dark:block")}
          src={project.coverDark}
        />
      )}
    </>
  );
}
