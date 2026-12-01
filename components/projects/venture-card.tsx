import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ProjectIcon } from "@/components/projects/project-icon";
import type { Project } from "@/lib/content";
import { hash } from "@/lib/math";

// Most a card leans either way, and least, so none sits dead straight
const MAX_TILT_DEG = 4;
const MIN_TILT_DEG = 1.2;
// Most a card strays from its place in the pile, in pixels
const MAX_SHIFT_X = 6;
const MAX_SHIFT_Y = 10;

// Same lean and shift for a card on every visit and on server and browser
function scatter(index: number) {
  const side = hash(index * 3 + 1) < 0.5 ? -1 : 1;
  const tilt =
    side * (MIN_TILT_DEG + hash(index * 3 + 2) * (MAX_TILT_DEG - MIN_TILT_DEG));
  const dx = (hash(index * 7 + 5) * 2 - 1) * MAX_SHIFT_X;
  const dy = (hash(index * 11 + 9) * 2 - 1) * MAX_SHIFT_Y;
  return { tilt, dx, dy };
}

const iconShadow = "0 2px 8px rgba(0,0,0,0.18), 0 1px 2px rgba(0,0,0,0.12)";

interface VentureCardProps {
  project: Project;
  /** Photo of the venture's landing page, when one could be taken */
  shot?: string;
  index: number;
  isEager: boolean;
}

// A venture as a photo print: its landing page in a frame, and its app icon
// and name on the strip below. Without a photo, the frame shows the icon.
export function VentureCard({
  project,
  shot,
  index,
  isEager,
}: VentureCardProps) {
  const { tilt, dx, dy } = scatter(index);
  const lean = {
    "--tilt": `${tilt.toFixed(2)}deg`,
    "--dx": `${dx.toFixed(1)}px`,
    "--dy": `${dy.toFixed(1)}px`,
  } as CSSProperties;

  return (
    <Link
      aria-label={project.title}
      className="group relative block outline-none hover:z-20 focus-visible:z-20"
      href={`/projects/${project.slug}`}
      style={lean}
    >
      <div className="rounded-md border border-black/[0.06] bg-white p-1.5 pb-2 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_24px_-8px_rgba(0,0,0,0.22)] transition-[transform,box-shadow] duration-300 ease-out [transform:translate(var(--dx),var(--dy))_rotate(var(--tilt))] group-hover:shadow-[0_2px_4px_rgba(0,0,0,0.08),0_18px_36px_-10px_rgba(0,0,0,0.32)] group-focus-visible:ring-2 group-focus-visible:ring-ring motion-reduce:transition-none sm:p-2 sm:pb-2.5 dark:border-white/10 dark:bg-zinc-900 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_10px_24px_-8px_rgba(0,0,0,0.7)] group-hover:[transform:translateY(-6px)_rotate(0deg)_scale(1.04)]">
        <div className="relative aspect-[8/5] select-none overflow-hidden rounded-[3px] bg-zinc-100 ring-1 ring-black/5 ring-inset dark:bg-zinc-800 dark:ring-white/10">
          {shot ? (
            <Image
              alt={`${project.title} landing page`}
              className="pointer-events-none object-cover object-top"
              draggable={false}
              fill
              priority={isEager}
              sizes="(min-width: 640px) 200px, 45vw"
              src={shot}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              {/* The icon again, blown up and blurred, tints the empty frame */}
              <div
                aria-hidden
                className="absolute inset-[-25%] opacity-40 blur-2xl saturate-150 dark:opacity-30"
              >
                <ProjectIcon project={project} sizes="96px" />
              </div>
              <div
                className="relative aspect-square w-[34%] overflow-hidden rounded-[22%]"
                style={{ boxShadow: iconShadow }}
              >
                <ProjectIcon isEager={isEager} project={project} sizes="72px" />
              </div>
            </div>
          )}
        </div>
        <div className="mt-1.5 flex min-w-0 items-center gap-1.5 px-0.5 sm:mt-2 sm:gap-2">
          <div
            className="relative size-5 shrink-0 overflow-hidden rounded-[22%] sm:size-6"
            style={{ boxShadow: iconShadow }}
          >
            <ProjectIcon project={project} sizes="24px" />
          </div>
          <p className="min-w-0 select-none truncate font-medium text-[12px] text-foreground/85 leading-tight sm:text-[13px]">
            {project.title}
          </p>
        </div>
      </div>
    </Link>
  );
}
