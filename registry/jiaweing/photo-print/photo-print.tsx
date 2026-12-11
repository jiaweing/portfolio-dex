import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

type PhotoPrintProps = Omit<ComponentProps<"div">, "title" | "children"> & {
  /** Address of the photo */
  image: string;
  /** Alt text for the photo. Empty by default, as the name is printed below it. */
  alt?: string;
  /** Name printed on the strip under the photo */
  title: string;
  /** Short note at the end of the strip, such as a year */
  caption?: ReactNode;
  /** Small mark before the name. A string is read as an image address. */
  icon?: ReactNode;
  /** Place in the pile. It seeds the lean and the shift, so each print sits its own way. */
  index?: number;
  /** Makes the print a link to this address */
  href?: string;
  /** Loads the photo straight away, for prints at the top of the page */
  eager?: boolean;
};

const MAX_TILT_DEG = 4;
const MIN_TILT_DEG = 1.2;
const MAX_SHIFT_X = 6;
const MAX_SHIFT_Y = 10;

const ICON_SHADOW = "0 2px 8px rgba(0,0,0,0.18), 0 1px 2px rgba(0,0,0,0.12)";

const CARD_CLASS =
  "block rounded-[16px] bg-card p-1.5 pb-2 text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_24px_-8px_rgba(0,0,0,0.22)] outline-none transition-[transform,box-shadow] duration-300 ease-out [transform:translate(var(--print-dx),var(--print-dy))_rotate(var(--print-tilt))] focus-visible:ring-2 focus-visible:ring-ring group-focus-within/print:[transform:translateY(-6px)_rotate(0deg)_scale(1.04)] group-hover/print:shadow-[0_2px_4px_rgba(0,0,0,0.08),0_18px_36px_-10px_rgba(0,0,0,0.32)] group-hover/print:[transform:translateY(-6px)_rotate(0deg)_scale(1.04)] motion-reduce:transition-none sm:rounded-[20px] sm:p-2 sm:pb-2.5 dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_10px_24px_-8px_rgba(0,0,0,0.7)]";

/** A steady number from 0 to 1 for a whole number, the same on every render */
function hash(n: number) {
  const value = Math.sin(n * 127.1 + 311.7) * 43_758.5453;
  return value - Math.floor(value);
}

/**
 * A lean and a small shift for the print at this place. They come from the
 * index alone, so the pile looks the same on the server and in the browser.
 */
function scatter(index: number) {
  const side = hash(index * 3 + 1) < 0.5 ? -1 : 1;
  const tilt =
    side * (MIN_TILT_DEG + hash(index * 3 + 2) * (MAX_TILT_DEG - MIN_TILT_DEG));
  const dx = (hash(index * 7 + 5) * 2 - 1) * MAX_SHIFT_X;
  const dy = (hash(index * 11 + 9) * 2 - 1) * MAX_SHIFT_Y;
  return { tilt, dx, dy };
}

function PrintIcon({ icon }: { icon: ReactNode }) {
  if (typeof icon === "string") {
    return (
      <span
        className="relative block size-5 shrink-0 overflow-hidden rounded-[22%] sm:size-6"
        style={{ boxShadow: ICON_SHADOW }}
      >
        {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
        <img
          alt=""
          className="size-full object-cover"
          draggable={false}
          loading="lazy"
          src={icon}
        />
      </span>
    );
  }
  return (
    <span className="flex size-5 shrink-0 items-center justify-center sm:size-6 [&>svg]:size-full">
      {icon}
    </span>
  );
}

/**
 * A photo as a paper print dropped on a table: it leans a little and sits
 * slightly off its place, then lifts and straightens when the pointer or the
 * keyboard reaches it. A strip under the photo holds a mark, a name and a
 * short note. It fills the width of its parent.
 */
function PhotoPrint({
  image,
  alt = "",
  title,
  caption,
  icon,
  index = 0,
  href,
  eager = false,
  className,
  style,
  ...props
}: PhotoPrintProps) {
  const { tilt, dx, dy } = scatter(index);
  const vars = {
    "--print-tilt": `${tilt.toFixed(2)}deg`,
    "--print-dx": `${dx.toFixed(1)}px`,
    "--print-dy": `${dy.toFixed(1)}px`,
    ...style,
  } as CSSProperties;

  const body = (
    <>
      <span className="relative block aspect-[8/5] select-none overflow-hidden rounded-[10px] bg-muted ring-1 ring-foreground/5 ring-inset sm:rounded-[12px]">
        {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
        <img
          alt={alt}
          className="absolute inset-0 size-full object-cover object-top"
          decoding="async"
          draggable={false}
          loading={eager ? "eager" : "lazy"}
          src={image}
        />
      </span>
      <span className="mt-1.5 flex min-w-0 items-center gap-1.5 px-0.5 sm:mt-2 sm:gap-2">
        {icon === undefined || icon === null ? null : <PrintIcon icon={icon} />}
        <span className="min-w-0 flex-1 truncate font-medium text-[12px] text-foreground/85 sm:text-[13px]">
          {title}
        </span>
        {caption === undefined || caption === null ? null : (
          <span className="shrink-0 text-[10px] text-muted-foreground tabular-nums sm:text-[11px]">
            {caption}
          </span>
        )}
      </span>
    </>
  );

  return (
    // The outer box keeps still and takes the hover, so the print cannot
    // slide out from under the pointer and flicker as it straightens.
    <div
      className={cn(
        "group/print relative focus-within:z-20 hover:z-20",
        className
      )}
      data-slot="photo-print"
      style={vars}
      {...props}
    >
      {href ? (
        <a className={CARD_CLASS} href={href}>
          {body}
        </a>
      ) : (
        <div className={CARD_CLASS}>{body}</div>
      )}
    </div>
  );
}

export { PhotoPrint, type PhotoPrintProps };
