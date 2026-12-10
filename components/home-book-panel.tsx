import type { ReactNode } from "react";
import { SeasonalCardAccent } from "@/components/SeasonalCardAccent";
import type { SnowLook } from "@/components/SeasonalSnow";
import { cn } from "@/lib/utils";

/* The passport and the guestbook on the home page: each one a wide tile
   cut from the same cloth as the At a glance tiles above them, a soft fill
   with no edge. On a wide screen the words take a narrow column beside the
   book, the passport's on the left and the guestbook's on the right, so
   the two read as a pair. Narrower, the words sit over the book. */

export function HomeBookPanel({
  id,
  about,
  book,
  flip = false,
  snow = "cap",
  className,
}: {
  /** The anchor the section answers to, such as "passport" */
  id: string;
  /** The heading, a line about it and its numbers or buttons */
  about: ReactNode;
  book: ReactNode;
  /** The words on the right of the book, on a wide screen */
  flip?: boolean;
  snow?: SnowLook;
  className?: string;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className={cn(
        "home-book relative grid scroll-mt-24 overflow-hidden rounded-3xl bg-muted/30 p-4 sm:p-6 lg:p-8",
        flip
          ? "min-[1360px]:grid-cols-[minmax(0,1fr)_15rem]"
          : "min-[1360px]:grid-cols-[15rem_minmax(0,1fr)]",
        // Each side of 1360px has its own rules, so neither has to win
        "max-[1359px]:gap-5 min-[1360px]:gap-8",
        className
      )}
      id={id}
    >
      <SeasonalCardAccent className="z-0" snow={snow} />
      <div
        className={cn(
          "relative z-[1] flex flex-col gap-5",
          "sm:max-[1359px]:flex-row sm:max-[1359px]:items-end sm:max-[1359px]:justify-between",
          "min-[1360px]:justify-between min-[1360px]:py-1",
          flip && "min-[1360px]:order-last"
        )}
      >
        {about}
      </div>
      <div className="relative z-[1] min-w-0">{book}</div>
    </section>
  );
}

/** The heading and the line under it, at the top of the words */
export function HomeBookTitle({
  id,
  title,
  children,
}: {
  id: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="max-w-sm space-y-1.5">
      <h3
        className="flex items-center gap-1.5 font-semibold"
        id={`${id}-title`}
      >
        {title}
      </h3>
      <div className="text-muted-foreground text-sm">{children}</div>
    </div>
  );
}

/** A number in the At a glance face, with its label under it */
export function HomeBookFigure({
  value,
  label,
}: {
  value: ReactNode;
  label: string;
}) {
  return (
    <div className="flex flex-col">
      <span className="glance-loud font-semibold text-4xl text-foreground leading-none">
        {value}
      </span>
      <span className="glance-quiet mt-1.5 text-muted-foreground text-sm">
        {label}
      </span>
    </div>
  );
}
