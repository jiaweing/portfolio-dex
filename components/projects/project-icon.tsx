"use client";

import Image from "next/image";
import { useState } from "react";
import { GenerativeGradient } from "@/components/GenerativeGradient";
import type { Project } from "@/lib/content";
import { unavatarIcon } from "@/lib/favicon-urls";
import { cn } from "@/lib/utils";

interface ProjectIconProps {
  project: Pick<Project, "title" | "logo" | "logoDark" | "url" | "isSiteGone">;
  /** Width the icon shows at, for the browser to pick an image size */
  sizes: string;
  isEager?: boolean;
}

const HAS_SCHEME = /^https?:\/\//;

const isOptimizable = (src: string) =>
  src.startsWith("/") && !src.toLowerCase().endsWith(".svg");

const hostOf = (url: string) => {
  try {
    return new URL(HAS_SCHEME.test(url) ? url : `https://${url}`).hostname;
  } catch {
    return null;
  }
};

// The app icon of a project, filling its box: the project's logo, else its
// site's favicon on a plain tile, else a gradient made from its name
export function ProjectIcon({ project, sizes, isEager }: ProjectIconProps) {
  const [faviconError, setFaviconError] = useState(false);
  // A site that is gone has no favicon to fetch
  const host = project.url && !project.isSiteGone ? hostOf(project.url) : null;

  if (project.logo) {
    return (
      <>
        <Image
          alt={project.title}
          className={cn(
            "pointer-events-none h-full w-full object-cover",
            project.logoDark && "dark:hidden"
          )}
          draggable={false}
          fill
          priority={isEager}
          sizes={sizes}
          src={project.logo}
          // Local logos go through the image optimizer, sized for the tile;
          // SVGs and logos hosted elsewhere load as they are
          unoptimized={!isOptimizable(project.logo)}
        />
        {project.logoDark && (
          <Image
            alt={project.title}
            className="pointer-events-none hidden h-full w-full object-cover dark:block"
            draggable={false}
            fill
            priority={isEager}
            sizes={sizes}
            src={project.logoDark}
            unoptimized={!isOptimizable(project.logoDark)}
          />
        )}
      </>
    );
  }

  if (host && !faviconError) {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800">
        <div className="relative h-2/3 w-2/3">
          <Image
            alt={project.title}
            className="pointer-events-none object-contain"
            draggable={false}
            fill
            onError={() => setFaviconError(true)}
            sizes={sizes}
            src={unavatarIcon(host)}
            // Outside images never go through our optimizer
            unoptimized
          />
        </div>
      </div>
    );
  }

  return <GenerativeGradient title={project.title} />;
}
