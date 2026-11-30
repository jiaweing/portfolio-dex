import "./u26/base.css";
import "./u26/type.css";
import "./u26/layout.css";
import "./u26/pieces.css";
import "./u26/hero.css";
import "./u26/hero-front.css";
import "./u26/responsive.css";
// The chapter styles, one sheet per chapter or page piece. The order here is
// the cascade order, so keep it.
import "./u26-chapters/queue.css";
import "./u26-chapters/founder.css";
import "./u26-chapters/grind.css";
import "./u26-chapters/drops.css";
import "./u26-chapters/live.css";
import "./u26-chapters/recap.css";
import "./u26-chapters/end.css";
import "./u26-chapters/trail.css";
import "./u26-chapters/narrow.css";
import "./u26-chapters/sequel-stats.css";
import "./u26-chapters/builds.css";
import "./u26-chapters/sequel.css";
import "./u26-chapters/room-model.css";
import "./u26-chapters/tokens.css";
import { CODE_STATS } from "@/lib/wrapped-2026-data";
import { Broadcast } from "./broadcast";
import { Drops } from "./drops";
import { Finale } from "./finale";
import { body, display, hand } from "./fonts";
import { Founder } from "./founder";
import { Grind } from "./grind";
import { Hero } from "./hero";
import { Ticker } from "./parts";
import { PatchNotes } from "./patch-notes";
import { Queue } from "./queue";
import { RoomGate } from "./room/room-gate";
import { RoomMini } from "./room/room-mini";
import { Sequel } from "./sequel";
import { Tokens } from "./tokens";
import { Trail } from "./trail";
import type { WrappedData } from "./types";

/* 2026 Wrapped: the year laid out with the art direction of a game's big
   release page. Each chapter lives in its own file; this one puts them in
   order and works out the few numbers more than one chapter needs. */

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

export function Wrapped2026({
  days,
  posts,
  postTotal,
  postTotalLast,
  perMonth,
  social,
  socialSince,
}: WrappedData) {
  const total = days.reduce((sum, d) => sum + d.count, 0);
  const contributions = total || CODE_STATS.contributionsFallback;
  const best = days.reduce<(typeof days)[number] | undefined>(
    (top, d) => (!top || d.count > top.count ? d : top),
    undefined
  );
  const peak = Math.max(0, ...perMonth);
  const peakMonth = perMonth.indexOf(peak);
  const room = {
    days,
    posts,
    postTotal,
    postTotalLast,
    perMonth,
    social,
    socialSince,
  };

  return (
    <div
      className={`u26 ${display.variable} ${body.variable} ${hand.variable}`}
    >
      <Hero contributions={contributions} />
      <Trail />
      <main>
        <Ticker
          words={[
            "2026 Wrapped is here",
            "A Major year",
            "New class: Founder",
            "Ryu has dropped",
            "Job hunting removed",
          ]}
        />
        <Queue />
        <div className="u26-tape" />
        <Founder />
        <Grind days={days} />
        <Tokens />
        <Ticker
          duration={44}
          tape="var(--cyan)"
          words={[
            "Supply drop incoming",
            "72 apps",
            "400+ models",
            "250+ MCP tools",
            "Handle with care",
          ]}
        />
        <Drops />
        <Broadcast
          perMonth={perMonth}
          posts={posts}
          postTotal={postTotal}
          postTotalLast={postTotalLast}
          social={social}
          socialSince={socialSince}
        />
        <Sequel
          contributions={contributions}
          postTotal={postTotal}
          postTotalLast={postTotalLast}
          social={social}
        />
        <div className="u26-tape" />
        <PatchNotes
          bestDay={
            best
              ? {
                  count: best.count,
                  label: `${SHORT[Number(best.date.slice(5, 7)) - 1]} ${Number(best.date.slice(8, 10))}`,
                }
              : undefined
          }
          contributions={contributions}
          postPeak={
            peak > 0
              ? { count: peak, month: MONTH_NAMES[peakMonth] }
              : undefined
          }
          postTotal={postTotal}
          postTotalLast={postTotalLast}
        />
        <RoomMini data={room} />
        <Finale />
      </main>
      <RoomGate
        data={room}
        fonts={`${display.variable} ${body.variable} ${hand.variable}`}
      />
    </div>
  );
}
