"use client";

import { DistortionWave, type DistortionWaveHandle } from "distortion-waves";
import Image from "next/image";
import { useRef } from "react";
import { nf } from "@/lib/format";
import { easeOutCubic } from "@/lib/math";
import { HOOK, SIDE_QUESTS } from "@/lib/wrapped-2026-data";
import { useAutoSwitch, useCountUp, useSeen, useWarmWhenNear } from "./hooks";
import { WAVE_PALETTE } from "./inks";
import { ChapterHead } from "./parts";

/* Chapter 1, the plot twist. A grey matchmaking lobby counts up 4,100
   applications and finds 0 interviews. Pressing "Host my own" sends a
   Distortion Wave up from the button and leaves the company behind. */

const FEED = [0, 1, 2, 3, 4, 5];

/* The only colour in the grey lobby: while the queue went nowhere, life
   didn't. */
function SideQuests() {
  return (
    <div className="u26-quests">
      <p className="u26-kicker">Side quests while queuing</p>
      <ul>
        {SIDE_QUESTS.map((q) => (
          <li data-done={q.done} key={q.id}>
            <span aria-hidden="true" className="u26-quest-tick" />
            <span>{q.title}</span>
            <span className="u26-quest-chip">
              {q.done ? "Complete" : "In progress"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Lobby({ count, done }: { count: number; done: boolean }) {
  return (
    <div className="u26-lobby">
      <div className="u26-lobby-bar">
        <span aria-hidden="true" className="u26-lobby-lights">
          <i />
          <i />
          <i />
        </span>
        <span className="u26-kicker">Quick play: find a job</span>
        <span className="u26-lobby-status" data-done={done}>
          <i aria-hidden="true" />
          {done ? "No match found" : "Searching"}
        </span>
      </div>
      <div className="u26-lobby-body">
        <div className="u26-lobby-stats">
          <div>
            <p className="u26-kicker">Applications sent</p>
            <p className="u26-num u26-lobby-big">
              <span className="sr-only">{nf.format(HOOK.applied)}</span>
              <span aria-hidden="true">{nf.format(count)}</span>
            </p>
          </div>
          <div>
            <p className="u26-kicker">Interviews found</p>
            <p className="u26-num u26-lobby-big u26-lobby-zero">
              {HOOK.interviews}
            </p>
          </div>
        </div>
        <div className="u26-lobby-side">
          <ol aria-hidden="true" className="u26-lobby-feed">
            {FEED.map((back) => {
              const n = count - back;
              return (
                <li data-empty={n < 1} key={back}>
                  <span className="u26-lobby-no">
                    #{nf.format(Math.max(n, 0))}
                  </span>
                  <span>Application sent</span>
                  <span className="u26-lobby-chip">No interview</span>
                </li>
              );
            })}
          </ol>
          <SideQuests />
        </div>
      </div>
    </div>
  );
}

function Founded() {
  return (
    <div className="u26-founded">
      <div aria-hidden="true" className="u26-founded-rays" />
      <div className="u26-founded-inner">
        <p className="u26-hand u26-founded-so">So I started</p>
        <p className="u26-display u26-founded-big">
          my own
          <br />
          company.
        </p>
        <div className="u26-founded-card">
          <span className="u26-founded-logo">
            <Image alt="" height={44} src="/logos/amajor.svg" width={44} />
          </span>
          <span>
            <b>A Major</b>
            Building the foundation for AI agents. A software company for the
            agent era. Bootstrapped, no outside money.
          </span>
        </div>
      </div>
    </div>
  );
}

export function Queue() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.45);
  const button = useRef<HTMLButtonElement>(null);
  const wave = useRef<DistortionWaveHandle>(null);
  useWarmWhenNear(ref, wave);
  // Count the applications up once the lobby is on screen
  const [count, done] = useCountUp(HOOK.applied, seen, 2600, easeOutCubic);
  // Nobody should leave thinking the story ends in the queue: if the button
  // is left alone for a while, it presses itself
  const [revealed, setRevealed] = useAutoSwitch(done, 5200);

  const toggle = () => setRevealed(!revealed);

  return (
    <section
      aria-labelledby="queue-title"
      className="u26-band u26-queue"
      id="queue"
    >
      <div className="u26-wrap">
        <ChapterHead
          day="Chapter 1"
          id="queue-title"
          share="queue"
          title="Matchmaking failed"
        >
          The year starts in a queue that never popped: 4,100 job applications,
          and not one interview.
        </ChapterHead>
        <div ref={ref}>
          <DistortionWave
            className="u26-stage"
            overlay={
              <div className="u26-stage-foot">
                <p
                  className="u26-hand u26-stage-note"
                  data-on={done && !revealed}
                >
                  nobody is letting me in. fine.
                </p>
                <button
                  className={`u26-btn ${revealed ? "" : "u26-btn--foil"} u26-stage-btn`}
                  data-pulse={done && !revealed}
                  onClick={toggle}
                  ref={button}
                  type="button"
                >
                  {revealed ? "Back to the queue" : "Host my own"}
                </button>
              </div>
            }
            palette={WAVE_PALETTE}
            prewarm={false}
            ref={wave}
            revealed={revealed}
            revealedContent={<Founded />}
            source={button}
            type="vertical"
          >
            <Lobby count={count} done={done} />
          </DistortionWave>
        </div>
        <p className="u26-queue-proof">
          <a href={HOOK.href} rel="noopener noreferrer" target="_blank">
            The post about it is pinned on Threads, with {HOOK.likes} likes
            <span aria-hidden="true"> ↗</span>
          </a>
        </p>
      </div>
    </section>
  );
}
