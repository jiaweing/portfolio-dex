"use client";

import { X } from "lucide-react";
import { useState } from "react";
import {
  clampSpot,
  type Placed,
  SIG_WIDTH,
  type Spot,
} from "@/lib/guestbook-layout";
import { cn } from "@/lib/utils";
import { body, C, day, display, hand, nf, Paper } from "./guestbook-pages";
import { INK_FILL, type Owned } from "./owned";

/* The signed pages of the guestbook on /guestbook. Nothing is ruled: a
   signature sits wherever its owner put it, at its own tilt, the way stamps
   land in the passport. Your own can be picked up and put down again. */

/** A spot on a page and the page it is on */
export type PageSpot = Spot & { page: number };

/** Where a press is over its page, as fractions of the page */
function spotOn(event: React.PointerEvent | React.MouseEvent): Spot | null {
  const page = (event.currentTarget as HTMLElement).closest<HTMLElement>(
    "[data-guestbook-page]"
  );
  if (!page) {
    return null;
  }
  const box = page.getBoundingClientRect();
  return {
    x: (event.clientX - box.left) / box.width,
    y: (event.clientY - box.top) / box.height,
  };
}

/** Its place in the book: left, top, width and the pull back to its middle */
const seat = (spot: Spot) => ({
  left: `${spot.x * 100}%`,
  top: `${spot.y * 100}%`,
  width: `${SIG_WIDTH * 100}%`,
  translate: "-50% -50%",
});

function Caption({ placed, mine }: { placed: Placed; mine: boolean }) {
  const { entry } = placed;
  return (
    <div className="flex max-w-full flex-col items-center gap-[0.25em] whitespace-nowrap">
      {(entry.name || mine) && (
        <div className="flex max-w-full items-center gap-1.5">
          {entry.name && (
            <span
              className={cn(
                hand,
                "truncate text-[clamp(13px,4.4cqw,20px)] leading-none"
              )}
            >
              {entry.name}
            </span>
          )}
          {mine && (
            <span
              className={cn(
                display,
                "shrink-0 rounded-full px-1.5 py-0.5 text-[clamp(8px,2.2cqw,10px)] leading-none"
              )}
              style={{ background: C.pink, color: C.ink }}
            >
              YOU
            </span>
          )}
        </div>
      )}
      <span
        className={cn(
          body,
          "font-semibold text-[clamp(8px,2.3cqw,11px)] tabular-nums leading-none"
        )}
        style={{ color: C.faint }}
      >
        No. {nf.format(placed.place + 1)},{" "}
        {day.format(new Date(entry.createdAt))}
      </span>
    </div>
  );
}

function Signature({
  placed,
  mine,
  onDelete,
  onMove,
}: {
  placed: Placed;
  mine: boolean;
  onDelete: (id: string) => void;
  onMove: (id: string, spot: PageSpot) => void;
}) {
  const { entry } = placed;
  // Where it is while it is carried, and how far off its middle it was held
  const [carry, setCarry] = useState<
    (Spot & { dx: number; dy: number }) | null
  >(null);
  const at = carry ?? placed;

  /** Where it would sit with the pointer here, held where it was picked up */
  const under = (e: React.PointerEvent, held: { dx: number; dy: number }) => {
    const press = spotOn(e);
    return press && clampSpot(press.x - held.dx, press.y - held.dy);
  };

  // Your own signature can be picked up and put down somewhere else
  const grab = mine
    ? {
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          const press = spotOn(e);
          if (!press || (e.target as HTMLElement).closest("button")) {
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          setCarry({
            x: placed.x,
            y: placed.y,
            dx: press.x - placed.x,
            dy: press.y - placed.y,
          });
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          const spot = carry && under(e, carry);
          if (carry && spot) {
            setCarry({ ...carry, ...spot });
          }
        },
        // Read from the release itself: the last move may not be drawn yet
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          const spot = carry && under(e, carry);
          if (spot && (spot.x !== placed.x || spot.y !== placed.y)) {
            onMove(entry.id, { page: placed.page, ...spot });
          }
          setCarry(null);
        },
        onPointerCancel: () => setCarry(null),
      }
    : {};

  return (
    <div
      className={cn(
        "group absolute flex flex-col items-center",
        mine && "cursor-grab touch-none select-none active:cursor-grabbing",
        carry && "z-10"
      )}
      // Kept from turning the page, so a press can pick it up
      data-book-keep={mine ? "" : undefined}
      data-guestbook-signature={entry.id}
      style={{
        ...seat(at),
        rotate: `${entry.rotation}deg`,
        scale: carry ? "1.06" : undefined,
        transition: carry ? "none" : "scale 150ms ease",
      }}
      {...grab}
    >
      <svg
        aria-label={entry.name ? `Signed by ${entry.name}` : "Signature"}
        className="aspect-[2/1] w-full"
        role="img"
        viewBox={entry.viewBox.join(" ")}
      >
        {entry.paths.map((p, i) => (
          <path d={p.d} fill={INK_FILL[p.color]} key={`${entry.id}-${i}`} />
        ))}
      </svg>
      <Caption mine={mine} placed={placed} />
      {mine && (
        <button
          aria-label="Remove my signature"
          className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-80"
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

/** Where the pen will come down: a cross and a short dotted rule, the mark
    a form leaves where it wants a signature */
function Mark({ spot, firm }: { spot: Spot; firm: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute flex aspect-[2/1] flex-col justify-end gap-[6%]",
        !firm && "opacity-70"
      )}
      style={seat(spot)}
    >
      <p
        className={cn(
          hand,
          "-rotate-3 text-center text-[clamp(16px,6cqw,28px)] leading-none"
        )}
        style={{ color: C.pink }}
      >
        Sign here
      </p>
      <div className="flex items-center gap-[4%]">
        <svg
          aria-hidden="true"
          className="size-[clamp(10px,3.4cqw,16px)] shrink-0"
          viewBox="0 0 20 20"
        >
          <path
            d="M3 3L17 17M17 3L3 17"
            stroke={C.pink}
            strokeLinecap="round"
            strokeWidth={3.4}
          />
        </svg>
        <span
          className="h-[3px] flex-1"
          style={{
            backgroundImage: `radial-gradient(circle, ${C.faint} 1.2px, transparent 1.6px)`,
            backgroundSize: "7px 3px",
          }}
        />
      </div>
    </div>
  );
}

function SignedPage({
  page,
  here,
  owned,
  placing,
  mark,
  onPlace,
  onDelete,
  onMove,
}: {
  page: number;
  here: Placed[];
  owned: Owned;
  placing: boolean;
  mark: PageSpot | null;
  onPlace: (spot: PageSpot) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, spot: PageSpot) => void;
}) {
  // Under a mouse, the mark follows the pointer until a press pins it
  const [hover, setHover] = useState<Spot | null>(null);
  const pinned = mark?.page === page ? mark : null;
  const shown = pinned ?? (placing ? hover : null);

  const whilePlacing = placing
    ? {
        onClick: (e: React.MouseEvent) => {
          const press = spotOn(e);
          if (press) {
            onPlace({ page, ...clampSpot(press.x, press.y) });
          }
        },
        onPointerMove: (e: React.PointerEvent) => {
          const press = e.pointerType === "mouse" ? spotOn(e) : null;
          setHover(press && clampSpot(press.x, press.y));
        },
        onPointerLeave: () => setHover(null),
      }
    : {};

  return (
    <Paper number={page + 1}>
      {/* A press picks a spot on the paper; "Pick a spot for me" above the
          book is the keyboard way in */}
      <div
        className={cn("absolute inset-0", placing && "cursor-crosshair")}
        // Kept from turning the page while a spot is being picked
        data-book-keep={placing ? "" : undefined}
        data-guestbook-page={page}
        {...whilePlacing}
      >
        {/* Big on a clean page, and tucked up by the page number on one
            that already has signatures to keep clear of */}
        {placing && !shown && (
          <p
            className={cn(
              hand,
              "pointer-events-none absolute inset-x-0 -rotate-2 text-center",
              here.length === 0
                ? "top-[44%] text-[clamp(22px,8cqw,40px)]"
                : "top-[2.5%] text-[clamp(14px,4.6cqw,22px)]"
            )}
            style={{ color: C.pink }}
          >
            Tap anywhere
          </p>
        )}
        {here.map((p) => (
          <Signature
            key={p.entry.id}
            mine={Boolean(owned[p.entry.id])}
            onDelete={onDelete}
            onMove={onMove}
            placed={p}
          />
        ))}
        {shown && <Mark firm={Boolean(pinned)} spot={shown} />}
      </div>
    </Paper>
  );
}

/** Every page after the title page, signatures wherever they were put */
export function signedPages({
  placed,
  count,
  ...rest
}: {
  placed: Placed[];
  count: number;
  owned: Owned;
  /** The visitor has the pen: a press on a page picks the spot */
  placing: boolean;
  /** The spot picked, while they write their signature */
  mark: PageSpot | null;
  onPlace: (spot: PageSpot) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, spot: PageSpot) => void;
}) {
  return Array.from({ length: count }, (_, i) => (
    <SignedPage
      here={placed.filter((p) => p.page === i + 1)}
      key={`page-${i + 1}`}
      page={i + 1}
      {...rest}
    />
  ));
}
