"use client";

import { DistortionWave, type DistortionWaveHandle } from "distortion-waves";
import Link from "next/link";
import { useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { useAutoSwitch, useSeen, useWarmWhenNear } from "./hooks";
import { WAVE_PALETTE } from "./inks";
import { EnterRoom } from "./parts";
import { ShareButton } from "./share/share-button";

/* The end of the Wrapped. Once it scrolls into view, a Distortion Wave rings
   out of 2026 and leaves next year behind: 2027, on the same sunburst
   the page opened with. The card is a toggle: pressing it again runs the
   wave back to 2026, and so on, by pointer or by Enter and Space. */

export function Finale() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.7);
  const year = useRef<HTMLParagraphElement>(null);
  const wave = useRef<DistortionWaveHandle>(null);
  useWarmWhenNear(ref, wave);
  // Once the visitor has turned the card, it no longer turns by itself
  const [next, setNext] = useAutoSwitch(seen, 1100);

  // The wave runs forwards to 2027 and back, eased, to 2026
  const turn = () => setNext(!next);

  const replay = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <section
      aria-labelledby="next-title"
      className="u26-band u26-finale"
      id="next"
    >
      <div className="u26-wrap">
        <p className="u26-hand u26-finale-kicker">that&apos;s a wrap.</p>
        <div ref={ref}>
          <DistortionWave
            className="u26-stage u26-stage--year"
            overlay={
              <button
                aria-label="Show 2027"
                aria-pressed={next}
                className="u26-year-toggle"
                onClick={turn}
                type="button"
              />
            }
            palette={WAVE_PALETTE}
            prewarm={false}
            ref={wave}
            revealed={next}
            revealedContent={
              <div className="u26-year u26-year--next">
                <div aria-hidden="true" className="u26-founded-rays" />
                <div className="u26-year-inner">
                  <p className="u26-tag u26-tag--paper">Up next</p>
                  <p className="u26-display u26-year-big" id="next-title">
                    2027
                  </p>
                  <p className="u26-hand u26-year-note">
                    in development. see you there.
                  </p>
                </div>
              </div>
            }
            source={year}
            type="center"
          >
            <div className="u26-year">
              <div className="u26-year-inner">
                <p className="u26-tag">Wrapped</p>
                <p className="u26-display u26-year-big" ref={year}>
                  2026
                </p>
                <p className="u26-hand u26-year-note">all wrapped up.</p>
              </div>
            </div>
          </DistortionWave>
        </div>
        <div className="u26-finale-ctas">
          <a
            className="u26-btn u26-btn--foil"
            href="https://ryuhq.com"
            rel="noopener noreferrer"
            target="_blank"
          >
            Check out Ryu <span aria-hidden="true">↗</span>
          </a>
          <EnterRoom />
          <ShareButton variant="button" />
          <button className="u26-btn" onClick={replay} type="button">
            Play it again
          </button>
          <Link className="u26-btn" href="/2025">
            2025 Wrapped <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
