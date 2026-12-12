import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { BetaTag, isBeta } from "@/components/projects/beta-tag";
import { ICON_SHADOW } from "@/components/projects/icon-shadow";
import { ProjectIcon } from "@/components/projects/project-icon";
import type { Project } from "@/lib/content";
import { hash } from "@/lib/math";
import { cn } from "@/lib/utils";
import "./venture-card.css";

// Most a card leans either way, and least, so none sits dead straight
const MAX_TILT_DEG = 4;
const MIN_TILT_DEG = 1.2;
// Most a card strays from its place in the pile, in pixels
const MAX_SHIFT_X = 6;
const MAX_SHIFT_Y = 10;
// Width a print's photo is shown at
const SHOT_SIZES = "(min-width: 640px) 220px, 45vw";

// Same lean and shift for a card on every visit and on server and browser
function scatter(index: number) {
  const side = hash(index * 3 + 1) < 0.5 ? -1 : 1;
  const tilt =
    side * (MIN_TILT_DEG + hash(index * 3 + 2) * (MAX_TILT_DEG - MIN_TILT_DEG));
  const dx = (hash(index * 7 + 5) * 2 - 1) * MAX_SHIFT_X;
  const dy = (hash(index * 11 + 9) * 2 - 1) * MAX_SHIFT_Y;
  return { tilt, dx, dy };
}

// The spot ink of a year's sticker in the Y2K print. It turns with the
// year, so every venture of one year wears the same colour.
const YEAR_INKS = ["pink", "amber", "cyan", "lime"] as const;

// Folding the year through 7 first keeps years four or twelve apart, such
// as 2013 and 2025, off the same ink.
function yearInk(year: string) {
  const value = Number.parseInt(year, 10);
  return Number.isNaN(value)
    ? undefined
    : YEAR_INKS[(value % 7) % YEAR_INKS.length];
}

interface VentureCardProps {
  project: Project;
  /** Photo of the venture's landing page, in its light colours */
  shot: string;
  /** The same page in its dark colours, when the site has them */
  shotDark?: string;
  index: number;
  isEager: boolean;
}

// A venture as a photo print: its landing page, and its app icon, name and
// year on the strip below. The print has no outline; its paper and its
// shadow set it off the page. In the Y2K style it becomes a Wrapped card
// with the year on a sticker (see venture-card.css).
//
// A site with dark colours of its own has two photos, one over the other,
// and the theme class on <html> picks which one shows. That class is set
// before the first paint and by the theme toggle, so the photo never
// flashes the wrong colours and swaps with the toggle, not only with the
// system setting. Both are fetched, so the swap has nothing to wait for.
// scroll={false}: the project opens as a popup over this page, so the page
// stays where it was. Next would otherwise scroll to the popup, which it
// skips for being fixed, and land on whatever follows it: the footer.
export function VentureCard({
  project,
  shot,
  shotDark,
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
      aria-label={
        project.year ? `${project.title}, ${project.year}` : project.title
      }
      className="vc group relative block outline-none hover:z-20 focus-visible:z-20"
      data-ink={project.year ? yearInk(project.year) : undefined}
      draggable={false}
      href={`/projects/${project.slug}`}
      scroll={false}
      style={lean}
    >
      <div className="vc-card rounded-[16px] bg-white p-1.5 pb-2 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_24px_-8px_rgba(0,0,0,0.22)] transition-[transform,box-shadow] duration-300 ease-out [transform:translate(var(--dx),var(--dy))_rotate(var(--tilt))] group-hover:shadow-[0_2px_4px_rgba(0,0,0,0.08),0_18px_36px_-10px_rgba(0,0,0,0.32)] group-focus-visible:ring-2 group-focus-visible:ring-ring motion-reduce:transition-none sm:rounded-[20px] sm:p-2 sm:pb-2.5 dark:bg-zinc-900 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_10px_24px_-8px_rgba(0,0,0,0.7)] group-hover:[transform:translateY(-6px)_rotate(0deg)_scale(1.04)]">
        <div className="vc-shot relative aspect-[8/5] select-none overflow-hidden rounded-[10px] bg-zinc-100 ring-1 ring-black/5 ring-inset sm:rounded-[12px] dark:bg-zinc-800 dark:ring-white/10">
          <Image
            alt={`${project.title} landing page`}
            className={cn(
              "pointer-events-none object-cover object-top",
              shotDark && "dark:invisible"
            )}
            draggable={false}
            fill
            // The first prints start loading straight away, but without a
            // preload, so they never hold up the bio's first paint
            loading={isEager ? "eager" : "lazy"}
            sizes={SHOT_SIZES}
            src={shot}
          />
          {shotDark && (
            <Image
              alt={`${project.title} landing page`}
              className="pointer-events-none invisible object-cover object-top dark:visible"
              draggable={false}
              fill
              loading={isEager ? "eager" : "lazy"}
              sizes={SHOT_SIZES}
              src={shotDark}
            />
          )}
        </div>
        <div className="vc-strip mt-1.5 flex min-w-0 items-center gap-1.5 px-0.5 sm:mt-2 sm:gap-2">
          <div
            className="relative size-5 shrink-0 overflow-hidden rounded-[22%] sm:size-6"
            style={{ boxShadow: ICON_SHADOW }}
          >
            <ProjectIcon project={project} sizes="24px" />
          </div>
          <div className="min-w-0 flex-1 select-none leading-tight">
            <p className="flex min-w-0 items-center gap-1.5">
              <span className="vc-name truncate font-medium text-[12px] text-foreground/85 sm:text-[13px]">
                {project.title}
              </span>
              {isBeta(project) && <BetaTag />}
            </p>
            {project.year && (
              <p className="vc-year text-[10px] text-muted-foreground tabular-nums sm:text-[11px]">
                {project.year}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
