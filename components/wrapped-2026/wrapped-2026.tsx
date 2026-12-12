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
import "./u26-chapters/visitors.css";
import "./u26-chapters/recap.css";
import "./u26-chapters/end.css";
import "./u26-chapters/trail.css";
import "./u26-chapters/narrow.css";
import "./u26-chapters/sequel-stats.css";
import "./u26-chapters/builds.css";
import "./u26-chapters/sequel.css";
import "./u26-chapters/room-model.css";
import "./u26-chapters/tokens.css";
// The Classic style's plain dress for the whole page. Last, so it wins.
import "./u26/classic.css";
import "./u26/classic-pieces.css";
import { formatDay, MONTH_NAMES } from "@/lib/format";
import { CODE_STATS } from "@/lib/wrapped-2026-data";
import { Broadcast } from "./broadcast";
import { summarise } from "./days";
import { Drops } from "./drops";
import { Finale } from "./finale";
import { FONT_CLASSES } from "./fonts";
import { Founder } from "./founder";
import { Grind } from "./grind";
import { Hero } from "./hero";
import { JumpHold } from "./jump-hold";
import { Ticker } from "./parts";
import { PatchNotes } from "./patch-notes";
import { Queue } from "./queue";
import { RoomGate } from "./room/room-gate";
import { RoomMini } from "./room/room-mini";
import { Sequel } from "./sequel";
import { Tokens } from "./tokens";
import { Trail } from "./trail";
import type { WrappedData } from "./types";
import { NoEdgeBlur } from "./u26/no-edge-blur";

/* 2026 Wrapped: the year laid out with the art direction of a game's big
   release page. Each chapter lives in its own file; this one puts them in
   order and works out the few numbers more than one chapter needs. */

export function Wrapped2026({
  days,
  posts,
  postTotal,
  postTotalLast,
  perMonth,
  social,
  socialSince,
}: WrappedData) {
  const { best, total } = summarise(days);
  const contributions = total || CODE_STATS.contributionsFallback;
  const peak = Math.max(0, ...perMonth);
  const peakMonth = perMonth.indexOf(peak);
  const fonts = FONT_CLASSES.join(" ");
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
    <div className={`u26 ${fonts}`}>
      <NoEdgeBlur />
      <JumpHold />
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
              ? { count: best.count, label: formatDay(best.date) }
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
      <RoomGate data={room} fonts={fonts} />
    </div>
  );
}
