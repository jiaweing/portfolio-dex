"use client";

import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/lib/content";
import { unavatarIcon } from "@/lib/favicon-urls";

const SIZES = {
  sm: { box: "h-8 w-8", favicon: "h-5 w-5", px: 20 },
  md: { box: "h-10 w-10", favicon: "h-6 w-6", px: 24 },
} as const;

interface ProjectFallbackIconProps {
  project: Pick<Project, "title" | "github" | "url" | "isSiteGone">;
  size: keyof typeof SIZES;
}

// Icon for a project without a logo: the GitHub mark for repos, else the
// site favicon, else nothing once the favicon fails to load
export function ProjectFallbackIcon({
  project,
  size,
}: ProjectFallbackIconProps) {
  const [faviconError, setFaviconError] = useState(false);
  const { box, favicon, px } = SIZES[size];
  const frame = `relative flex ${box} items-center justify-center overflow-hidden rounded-lg bg-black/20 backdrop-blur-sm`;

  if (project.github) {
    return (
      <div className={frame}>
        <Image
          alt="GitHub"
          height={px}
          src="/logos/github_white.svg"
          width={px}
        />
      </div>
    );
  }

  // A site that is gone has no favicon to fetch
  if (project.url && !project.isSiteGone && !faviconError) {
    return (
      <div className={frame}>
        <div className={`relative ${favicon}`}>
          <Image
            alt={`${project.title} favicon`}
            className="object-cover"
            fill
            onError={() => setFaviconError(true)}
            sizes={`${px}px`}
            src={unavatarIcon(new URL(project.url).hostname)}
            // Outside images never go through our optimizer
            unoptimized
          />
        </div>
      </div>
    );
  }

  return null;
}
