"use client";

import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ProjectContent } from "@/components/ProjectContent";
import { ProjectCover } from "@/components/projects/project-cover";
import { ProjectFallbackIcon } from "@/components/projects/project-fallback-icon";
import {
  type ProjectBodies,
  type ProjectListProps,
  sortByYearDesc,
} from "@/components/projects/project-list";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useCameSliding } from "@/components/ui/tab-slide";
import type { Project } from "@/lib/content";
import { cn } from "@/lib/utils";
import "swiper/css";
import "swiper/css/effect-cards";
import { EffectCards, Keyboard, Mousewheel } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

// Both layers fade and rise in the same way on mount, unless the whole tab
// slides in
const RISE_IN = {
  animate: { opacity: 1, y: 0 },
  initial: { opacity: 0, y: 20 },
  transition: { duration: 0.5, ease: "easeOut" },
} as const;

async function fetchBodies(): Promise<ProjectBodies> {
  const res = await fetch("/api/content/projects/bodies");
  if (!res.ok) {
    throw new Error("Failed to fetch the project texts");
  }
  return (await res.json()).bodies;
}

export function ProjectsCardStack({ projects }: ProjectListProps) {
  const sortedProjects = sortByYearDesc(projects);
  const came = useCameSliding();
  const riseIn = came ? { ...RISE_IN, initial: false } : RISE_IN;
  // The long texts come when the stack is opened; everything else about a
  // project is here from the start
  const { data: bodies } = useQuery({
    queryKey: ["project-bodies"],
    queryFn: fetchBodies,
    staleTime: 1_800_000,
  });

  const [activeIndex, setActiveIndex] = useState(0);
  const [debouncedActiveIndex, setDebouncedActiveIndex] = useState(0);

  // Debounce the heavy content render to unblock the main thread for scrolling
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedActiveIndex(activeIndex);
    }, 100);
    return () => clearTimeout(timer);
  }, [activeIndex]);

  if (!sortedProjects || sortedProjects.length === 0) {
    return null;
  }

  const displayedProject = sortedProjects[debouncedActiveIndex];
  const stack = (frameClassName: string) => (
    <CardStack
      activeIndex={activeIndex}
      frameClassName={frameClassName}
      onSlideChange={setActiveIndex}
      projects={sortedProjects}
    />
  );

  return (
    <>
      {/* Desktop Fixed Card Stack - Visible 2xl+ */}
      <motion.div
        {...riseIn}
        className="pointer-events-none fixed inset-0 z-30 hidden items-center justify-center 2xl:flex"
      >
        <div className="grid h-full w-full max-w-7xl grid-cols-2 gap-24 px-6">
          <div className="pointer-events-auto flex h-full max-h-[100vh] flex-col items-center justify-center">
            {stack("relative h-[420px] w-[320px]")}
          </div>
        </div>
      </motion.div>

      {/* Main Content & Mobile Stack */}
      <motion.div
        {...riseIn}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 py-12"
      >
        <div className="grid grid-cols-1 items-start gap-12 2xl:grid-cols-2 2xl:gap-24">
          {/* Mobile Stack (Visible < 2xl) */}
          <div className="order-1 flex flex-col items-center gap-6 2xl:hidden">
            {stack("relative h-[380px] w-[280px] sm:h-[420px] sm:w-[320px]")}
          </div>

          {/* Spacer for Desktop Grid Layering */}
          <div className="order-1 hidden 2xl:block" />

          {/* Right Column: Project Details */}
          <div className="order-2 mx-auto flex w-full max-w-4xl flex-col 2xl:mx-0 2xl:min-h-[50vh] 2xl:max-w-none">
            <AnimatePresence initial={!came} mode="wait">
              <motion.div
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                initial={{ opacity: 0, x: 20 }}
                key={debouncedActiveIndex}
                transition={{ duration: 0.3 }}
              >
                <ProjectContent
                  blocks={bodies?.[displayedProject.slug] ?? []}
                  project={displayedProject}
                  showHeader={false}
                  showLink={true}
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </>
  );
}

interface CardStackProps {
  projects: Project[];
  activeIndex: number;
  onSlideChange: (index: number) => void;
  frameClassName: string;
}

// Swipeable cover cards with the active project's summary below them
function CardStack({
  projects,
  activeIndex,
  onSlideChange,
  frameClassName,
}: CardStackProps) {
  return (
    <>
      <div className={frameClassName}>
        <CardSwiper onSlideChange={onSlideChange} projects={projects} />
      </div>
      <ActiveProjectInfo
        index={activeIndex}
        project={projects[activeIndex]}
        total={projects.length}
      />
    </>
  );
}

function CardSwiper({
  projects,
  onSlideChange,
}: Pick<CardStackProps, "projects" | "onSlideChange">) {
  return (
    <Swiper
      className="h-full w-full"
      effect={"cards"}
      grabCursor={true}
      keyboard={{ enabled: true }}
      loop={true}
      modules={[EffectCards, Keyboard, Mousewheel]}
      mousewheel={{ sensitivity: 1.5 }}
      onSlideChange={(s) => onSlideChange(s.realIndex)}
      speed={100}
    >
      {projects.map((project, index) => (
        <SwiperSlide
          className="overflow-hidden rounded-2xl border border-white/10 bg-white shadow-xl dark:bg-zinc-900"
          key={project.id}
        >
          <div className="relative h-full w-full">
            <ProjectCover
              isFirst={index === 0}
              project={project}
              sizes="320px"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}

function ActiveProjectInfo({
  project,
  index,
  total,
}: {
  project: Project;
  index: number;
  total: number;
}) {
  return (
    <div className="mt-6 flex flex-col items-center gap-4 text-center">
      <div className="flex flex-col items-center gap-1">
        {project.year && (
          <span className="font-semibold text-muted-foreground text-sm">
            {project.year}
          </span>
        )}
        <div className="flex items-center justify-center gap-3">
          <h2 className="font-semibold text-2xl text-foreground tracking-tight">
            {project.title}
          </h2>
          {project.logo ? (
            <>
              <Avatar
                className={cn(
                  "size-8 rounded-lg border border-white/10 bg-zinc-900/50",
                  project.logoDark && "dark:hidden"
                )}
              >
                <AvatarImage
                  alt={project.title}
                  className="object-cover"
                  src={project.logo}
                />
                <AvatarFallback>{project.title[0]}</AvatarFallback>
              </Avatar>
              {project.logoDark && (
                <Avatar className="hidden size-8 rounded-lg border border-white/10 bg-zinc-900/50 dark:flex">
                  <AvatarImage
                    alt={project.title}
                    className="object-cover"
                    src={project.logoDark}
                  />
                  <AvatarFallback>{project.title[0]}</AvatarFallback>
                </Avatar>
              )}
            </>
          ) : (
            // Keyed by slide so a failed favicon is retried on the next card
            <ProjectFallbackIcon key={index} project={project} size="sm" />
          )}
        </div>
      </div>
      <p className="line-clamp-2 max-w-sm text-muted-foreground/90 text-sm leading-relaxed">
        {project.description}
      </p>
      <span className="pt-2 font-medium text-muted-foreground text-xs tabular-nums tracking-widest">
        {index + 1} / {total}
      </span>
    </div>
  );
}
