import { cn } from "@/lib/utils";

/* The pages of the guestbook on /guestbook, drawn in the inks and hands of
   the guestbook on the lectern in the room. */

export const nf = new Intl.NumberFormat("en-GB");
export const day = new Intl.DateTimeFormat("en-GB", {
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
  pink: "oklch(0.699 0.226 351.9)",
};

export const hand = "font-[family-name:var(--font-u26-hand)]";
export const display = "font-[family-name:var(--font-u26-display)]";
export const body = "font-[family-name:var(--font-u26-body)]";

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
            Sign on any page, anywhere you like.
            <br />
            Turn the pages to see who came by.
          </>
        )}
      </p>
    </Paper>
  );
}
