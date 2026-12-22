import Image from "next/image";
import { GenerativeGradient } from "@/components/GenerativeGradient";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";

interface ProjectCoverProps {
  project: Pick<Project, "title" | "cover" | "siteCover">;
  className?: string;
  sizes: string;
  /** The first cover on screen, loaded ahead of the rest */
  isFirst?: boolean;
}

// The picture filling a project's card: the photo of its site, else its own
// cover art, else a gradient drawn from its name. A site with dark colours
// has two photos, swapped with the theme through CSS so nothing flashes on
// load. Both load lazily, so the browser fetches only the one on show. On a
// slow phone the covers below the screen load at the same time as the first
// one, so that one is asked for ahead of them.
export function ProjectCover({
  project,
  className,
  sizes,
  isFirst,
}: ProjectCoverProps) {
  const { title, cover, siteCover } = project;
  const light = siteCover?.light ?? cover;
  const dark = siteCover?.dark;
  if (!light) {
    return <GenerativeGradient title={title} />;
  }
  // A photo of a page is kept at its top, where its header and headline are
  const fit = cn("object-cover", siteCover && "object-top", className);
  const rank = isFirst ? "high" : "low";
  return (
    <>
      <Image
        alt={title}
        className={cn(fit, dark && "dark:hidden")}
        fetchPriority={rank}
        fill
        priority={isFirst && !dark}
        sizes={sizes}
        src={light}
        unoptimized
      />
      {dark && (
        <Image
          alt={title}
          className={cn(fit, "hidden dark:block")}
          fetchPriority={rank}
          fill
          sizes={sizes}
          src={dark}
          unoptimized
        />
      )}
    </>
  );
}
