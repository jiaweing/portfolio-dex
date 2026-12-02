import { X } from "lucide-react";
import { LINES } from "@/components/wrapped-2026/room/book-pages";
import type { GuestbookEntry } from "@/lib/guestbook";
import { cn } from "@/lib/utils";
import { INK_FILL, type Owned } from "./owned";

/* The pages of the guestbook on /guestbook, drawn in the inks and hands of
   the guestbook on the lectern in the room. */

export const nf = new Intl.NumberFormat("en-GB");
const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

// The room book's inks, so both books look like the same object
export const C = {
  cover: "oklch(0.42 0.11 18)",
  coverInk: "oklch(0.95 0.02 88)",
  paper: "oklch(0.955 0.032 88)",
  ink: "oklch(0.2 0.02 62)",
  ink3: "oklch(0.32 0.024 62)",
  faint: "rgba(60,40,20,0.45)",
  rule: "rgba(60,40,20,0.26)",
  pink: "oklch(0.699 0.226 351.9)",
};

export const hand = "font-[family-name:var(--font-u26-hand)]";
const display = "font-[family-name:var(--font-u26-display)]";
const body = "font-[family-name:var(--font-u26-body)]";

/** A hand-drawn underline, in the pink of the ribbon */
function Underline({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      viewBox="0 0 680 60"
    >
      <path
        d="M10 40C200 6 460 68 670 24"
        stroke={C.pink}
        strokeLinecap="round"
        strokeWidth={12}
      />
    </svg>
  );
}

function Count({ total }: { total: number | null }) {
  if (total === null) {
    return null;
  }
  return (
    <span
      className={cn(
        display,
        "rounded-full px-[1.2em] py-[0.5em] text-[clamp(11px,3.4cqw,16px)] uppercase"
      )}
      style={{ background: C.pink, color: C.ink }}
    >
      {total === 1 ? "1 signature" : `${nf.format(total)} signatures`}
    </span>
  );
}

export function Cover({ total }: { total: number | null }) {
  return (
    <div
      className="@container relative flex h-full w-full flex-col items-center justify-center gap-[6cqw] pr-[18%] pl-[6%] text-center"
      style={{
        background: `radial-gradient(circle at 30% 18%, rgb(255 255 255 / 0.1), transparent 60%), ${C.cover}`,
        color: C.coverInk,
        boxShadow: "inset 8px 0 0 rgb(0 0 0 / 0.22)",
      }}
    >
      {/* The elastic that keeps it shut */}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 right-[9%] w-[3.2%]"
        style={{ background: C.pink }}
      />
      <p
        className={cn(
          body,
          "font-semibold text-[3.6cqw] uppercase tracking-[0.3em] opacity-80"
        )}
      >
        Jia Wei Ng
      </p>
      <div className="w-full">
        <p className={cn(hand, "-rotate-3 text-[16cqw] leading-none")}>
          Guestbook
        </p>
        <Underline className="-mt-[2cqw] w-full" />
      </div>
      <Count total={total} />
    </div>
  );
}

export function Paper({
  children,
  number,
  className,
}: {
  children: React.ReactNode;
  number?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "@container relative flex h-full w-full flex-col p-[7%]",
        className
      )}
      style={{ background: C.paper, color: C.ink }}
    >
      {number !== undefined && (
        <span
          className={cn(
            body,
            "absolute top-[4%] font-semibold text-[clamp(10px,2.6cqw,13px)] tabular-nums",
            number % 2 === 0 ? "right-[7%]" : "left-[7%]"
          )}
          style={{ color: C.ink3 }}
        >
          {number}
        </span>
      )}
      {children}
    </div>
  );
}

export function TitlePage({
  total,
  status,
}: {
  total: number | null;
  status: "loading" | "ready" | "offline";
}) {
  return (
    <Paper className="items-center justify-center gap-[5cqw] text-center">
      <div className="w-[86%]">
        <p className={cn(hand, "-rotate-3 text-[15cqw] leading-none")}>
          Guestbook
        </p>
        <Underline className="-mt-[2cqw] w-full" />
      </div>
      <p
        className={cn(body, "font-bold text-[clamp(13px,4cqw,18px)]")}
        style={{ color: C.ink3 }}
      >
        Jia Wei's guestbook, 2026
      </p>
      <Count total={total} />
      <p
        className={cn(
          body,
          "font-semibold text-[clamp(12px,3.2cqw,15px)] leading-snug"
        )}
        style={{ color: C.ink3 }}
      >
        {status === "offline" ? (
          "The guestbook isn't open yet. Check back soon."
        ) : (
          <>
            Sign on the next free line.
            <br />
            Turn the page to see who came by.
          </>
        )}
      </p>
    </Paper>
  );
}

/** The dotted rule a line is signed on */
function Rule({ cross }: { cross?: boolean }) {
  return (
    <div className="relative flex h-[10px] items-center">
      {cross && (
        <svg
          aria-hidden="true"
          className="mr-2 size-[clamp(12px,3.6cqw,18px)] shrink-0"
          viewBox="0 0 20 20"
        >
          <path
            d="M3 3L17 17M17 3L3 17"
            stroke={C.pink}
            strokeLinecap="round"
            strokeWidth={3.4}
          />
        </svg>
      )}
      <span
        className="h-[3px] flex-1"
        style={{
          backgroundImage: `radial-gradient(circle, ${C.rule} 1.2px, transparent 1.6px)`,
          backgroundSize: "7px 3px",
        }}
      />
    </div>
  );
}

function No({ place }: { place: number }) {
  return (
    <span
      className={cn(display, "shrink-0 text-[clamp(10px,2.8cqw,13px)]")}
      style={{ color: C.pink }}
    >
      No. {nf.format(place + 1)}
    </span>
  );
}

function SignedLine({
  entry,
  place,
  mine,
  onDelete,
}: {
  entry: GuestbookEntry;
  place: number;
  mine: boolean;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group relative flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-0 flex-1 px-[6%] pt-[4%]">
        <svg
          aria-label={entry.name ? `Signed by ${entry.name}` : "Signature"}
          className="h-full w-full"
          role="img"
          style={{ rotate: `${entry.rotation / 2}deg` }}
          viewBox={entry.viewBox.join(" ")}
        >
          {entry.paths.map((p, i) => (
            <path d={p.d} fill={INK_FILL[p.color]} key={`${entry.id}-${i}`} />
          ))}
        </svg>
      </div>
      <Rule />
      <div className="mt-1.5 flex items-center gap-2">
        <No place={place} />
        {entry.name && (
          <span
            className={cn(
              hand,
              "truncate text-[clamp(15px,4.6cqw,22px)] leading-none"
            )}
          >
            {entry.name}
          </span>
        )}
        {mine && (
          <span
            className={cn(
              display,
              "shrink-0 rounded-full px-2 py-0.5 text-[clamp(9px,2.4cqw,11px)]"
            )}
            style={{ background: C.pink, color: C.ink }}
          >
            YOU
          </span>
        )}
        <span
          className={cn(
            body,
            "ml-auto shrink-0 font-semibold text-[clamp(10px,2.6cqw,12px)] tabular-nums"
          )}
          style={{ color: C.ink3 }}
        >
          {day.format(new Date(entry.createdAt))}
        </span>
      </div>
      {mine && (
        <button
          aria-label="Remove my signature"
          className="absolute top-1 right-0 flex size-6 items-center justify-center rounded-full opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100"
          onClick={() => onDelete(entry.id)}
          style={{ background: C.ink, color: C.paper }}
          type="button"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function FreeLine({
  place,
  onSign,
  disabled,
}: {
  place: number;
  onSign: () => void;
  disabled: boolean;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <button
        className={cn(
          hand,
          "flex min-h-0 flex-1 items-center justify-center text-[clamp(26px,9cqw,44px)] transition-transform hover:-rotate-2 hover:scale-105 disabled:opacity-50"
        )}
        disabled={disabled}
        onClick={onSign}
        style={{ color: C.pink }}
        type="button"
      >
        Sign here
      </button>
      <Rule cross />
      <div className="mt-1.5 flex items-center gap-2">
        <No place={place} />
      </div>
    </div>
  );
}

function EmptyLine() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-end pb-[calc(0.375rem+1.2em)]">
      <Rule />
    </div>
  );
}

/** Every page after the title page, three lines to a page */
export function linePages({
  entries,
  owned,
  free,
  count,
  canSign,
  onSign,
  onDelete,
}: {
  entries: GuestbookEntry[];
  owned: Owned;
  free: number;
  count: number;
  canSign: boolean;
  onSign: () => void;
  onDelete: (id: string) => void;
}) {
  const line = (place: number) => {
    const entry = entries[place];
    if (entry) {
      return (
        <SignedLine
          entry={entry}
          key={entry.id}
          mine={Boolean(owned[entry.id])}
          onDelete={onDelete}
          place={place}
        />
      );
    }
    if (place === free) {
      return (
        <FreeLine
          disabled={!canSign}
          key="free"
          onSign={onSign}
          place={place}
        />
      );
    }
    return <EmptyLine key={`empty-${place}`} />;
  };
  const pages: React.ReactNode[] = [];
  for (let page = 1; page < count; page++) {
    const first = (page - 1) * LINES;
    pages.push(
      <Paper key={`page-${page}`} number={page + 1}>
        <div className="flex min-h-0 flex-1 flex-col gap-[5%] pt-[6%]">
          {Array.from({ length: LINES }, (_, at) => line(first + at))}
        </div>
      </Paper>
    );
  }
  return pages;
}
