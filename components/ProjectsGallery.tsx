"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { ProjectCover } from "@/components/projects/project-cover";
import { ProjectFallbackIcon } from "@/components/projects/project-fallback-icon";
import {
  type ProjectListProps,
  sortByYearDesc,
} from "@/components/projects/project-list";
import { SeasonalCardAccent } from "@/components/SeasonalCardAccent";
import { snowLook } from "@/components/SeasonalSnow";
import { FadeIn } from "@/components/ui/fade-in";
import type { Project } from "@/lib/content";
import { openLink } from "@/lib/links";
import { cn } from "@/lib/utils";

// Sections in display order; projects with any other status go under "Other"
const STATUS_ORDER = ["Active", "Paused", "Past", "Cancelled", "Open Source"];

export function ProjectsGallery({ projects }: ProjectListProps) {
  const sortedProjects = sortByYearDesc(projects);

  const otherProjects = sortedProjects.filter(
    (p) =>
      !STATUS_ORDER.some(
        (s) => s.toLowerCase() === (p.status || "").toLowerCase()
      )
  );

  return (
    <div className="flex flex-col gap-12">
      {STATUS_ORDER.map((status, index) => (
        <ProjectGroup
          isFirst={index === 0}
          key={status}
          projects={sortedProjects.filter(
            (p) => p.status?.toLowerCase() === status.toLowerCase()
          )}
          title={status}
        />
      ))}
      <ProjectGroup projects={otherProjects} title="Other" />
    </div>
  );
}

function ProjectGroup({
  title,
  projects,
  isFirst = false,
}: {
  title: string;
  /** The group at the top of the page */
  isFirst?: boolean;
  projects: Project[];
}) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <h2 className="px-1 pl-4 font-medium text-2xl text-muted-foreground">
        {title}
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {projects.map((project, index) => (
          <ProjectCard
            index={index}
            isFirst={isFirst && index === 0}
            key={project.id}
            project={project}
          />
        ))}
      </div>
    </div>
  );
}

function ProjectCard({
  project,
  index,
  isFirst,
}: {
  project: Project;
  index: number;
  isFirst: boolean;
}) {
  // Motion values for 3D tilt
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Spring configuration for smooth animation
  const springConfig = { stiffness: 300, damping: 30 };
  const rotateX = useSpring(
    useTransform(y, [-0.5, 0.5], [10, -10]),
    springConfig
  );
  const rotateY = useSpring(
    useTransform(x, [-0.5, 0.5], [-10, 10]),
    springConfig
  );

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const xPos = (event.clientX - rect.left) / rect.width - 0.5;
    const yPos = (event.clientY - rect.top) / rect.height - 0.5;
    x.set(xPos);
    y.set(yPos);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <FadeIn delay={index * 0.05} key={project.id}>
      {/* No scroll: the project opens as a popup over this page */}
      <Link href={`/projects/${project.slug}`} scroll={false}>
        <div style={{ perspective: 1000 }}>
          <motion.div
            className="group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-xl bg-zinc-900/50 transition-colors hover:bg-zinc-900"
            onMouseLeave={handleMouseLeave}
            onMouseMove={handleMouseMove}
            style={{
              rotateX,
              rotateY,
              willChange: "transform",
              backfaceVisibility: "hidden",
              WebkitMaskImage: "-webkit-radial-gradient(white, black)",
            }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <ProjectCover
                className="transition-transform duration-500 group-hover:scale-105"
                isFirst={isFirst}
                project={project}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              />
              {/* Darkened behind the words: more so over a photo of a site,
                  which is often white with words of its own */}
              <div
                className={cn(
                  "absolute inset-0 transition-opacity",
                  project.siteCover
                    ? "bg-[linear-gradient(to_bottom,rgb(0_0_0/0.8)_0%,rgb(0_0_0/0.72)_17%,rgb(0_0_0/0.12)_36%,rgb(0_0_0/0.12)_46%,rgb(0_0_0/0.76)_64%,rgb(0_0_0/0.9)_100%)] opacity-95 group-hover:opacity-100"
                    : "bg-gradient-to-t from-black/80 via-black/20 to-black/40 opacity-60 group-hover:opacity-80"
                )}
              />
              {/* The site's own headline would read through the card's name
                  and blurb, so the photo is softened under both and stays
                  sharp in the middle */}
              {project.siteCover && (
                <>
                  <div className="absolute inset-x-0 top-0 h-1/4 backdrop-blur-[6px] [mask-image:linear-gradient(to_bottom,black_55%,transparent)]" />
                  <div className="absolute inset-x-0 bottom-0 h-1/2 backdrop-blur-[10px] [mask-image:linear-gradient(to_top,black_65%,transparent)]" />
                </>
              )}
            </div>
            {/* Drawn before the header so logos and buttons stay on top */}
            <SeasonalCardAccent className="z-0" snow={snowLook(index)} />

            {/* Top Content: Logo, Title, Year, Link */}
            <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-4">
              <div className="flex items-center gap-3">
                {project.logo ? (
                  <div className="relative h-10 w-10 overflow-hidden rounded-lg backdrop-blur-sm">
                    <Image
                      alt={`${project.title} logo`}
                      className={cn(
                        "h-full w-full object-cover",
                        project.logoDark && "dark:hidden"
                      )}
                      fill
                      sizes="40px"
                      src={project.logo}
                      unoptimized
                    />
                    {project.logoDark && (
                      <Image
                        alt={`${project.title} logo`}
                        className="hidden h-full w-full object-cover dark:block"
                        fill
                        sizes="40px"
                        src={project.logoDark}
                        unoptimized
                      />
                    )}
                  </div>
                ) : (
                  <ProjectFallbackIcon project={project} size="md" />
                )}
                <div className="flex flex-col">
                  <h3 className="font-medium text-lg text-white leading-tight">
                    {project.title}
                  </h3>
                  {project.year && (
                    <p className="text-white/70 text-xs tabular-nums">
                      {project.year}
                    </p>
                  )}
                </div>
              </div>

              {project.url && !project.isSiteGone && (
                <button
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-md transition-transform duration-100 hover:scale-110"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (project.url) {
                      openLink(project.url);
                    }
                  }}
                  type="button"
                >
                  <svg
                    fill="none"
                    height="16"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                    width="16"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <line x1="7" x2="17" y1="17" y2="7" />
                    <polyline points="7 7 17 7 17 17" />
                  </svg>
                </button>
              )}
            </div>

            {/* Bottom Content: Description & Badges */}
            <div className="absolute inset-x-0 bottom-0 z-10 p-4 text-left">
              <p className="mb-3 line-clamp-3 font-medium text-sm text-white/90 leading-relaxed">
                {project.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {project.badges?.map((badge, i) => (
                  <BadgePill color={badge.color} key={i} name={badge.name} />
                ))}
                {!project.badges?.length &&
                  project.techStack?.slice(0, 3).map((tech) => (
                    <span
                      className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white backdrop-blur-sm"
                      key={tech}
                    >
                      {tech}
                    </span>
                  ))}
              </div>
            </div>
          </motion.div>
        </div>
      </Link>
    </FadeIn>
  );
}

function BadgePill({ name, color }: { name: string; color: string }) {
  const colorMap: Record<string, string> = {
    default: "bg-white/20 text-white",
    gray: "bg-zinc-500/20 text-zinc-200",
    brown: "bg-orange-900/40 text-orange-200",
    orange: "bg-orange-500/20 text-orange-200",
    yellow: "bg-yellow-500/20 text-yellow-200",
    green: "bg-green-500/20 text-green-200",
    blue: "bg-blue-500/20 text-blue-200",
    purple: "bg-purple-500/20 text-purple-200",
    pink: "bg-pink-500/20 text-pink-200",
    red: "bg-red-500/20 text-red-200",
  };

  const colorClass = colorMap[color] || colorMap.default;

  return (
    <span
      className={`flex items-center gap-1 rounded-full px-2.5 py-1 font-medium text-xs backdrop-blur-sm ${colorClass}`}
    >
      {name}
    </span>
  );
}
