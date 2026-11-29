"use client";

import { DistortionWave, type DistortionWaveHandle } from "distortion-waves";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSeen } from "./parts";
import { ShareButton } from "./share/share-button";

/* The end of the Wrapped. Once it scrolls into view, a Distortion Wave rings
   out of 2026 and leaves next year behind: 2027, on the same sunburst
   the page opened with. The card is a toggle: pressing it again runs the
   wave back to 2026, and so on, by pointer or by Enter and Space. */

const WAVE_PALETTE = {
  colors: [
    [255, 184, 87],
    [255, 80, 173],
    [224, 54, 255],
    [115, 126, 255],
    [62, 241, 255],
    [105, 255, 160],
    [210, 255, 80],
  ] as [number, number, number][],
  ahead: [255, 80, 173] as [number, number, number],
  behind: [62, 241, 255] as [number, number, number],
};

export function Finale() {
  const [ref, seen] = useSeen<HTMLDivElement>(0.7);
  const year = useRef<HTMLParagraphElement>(null);
  const wave = useRef<DistortionWaveHandle>(null);
  const [next, setNext] = useState(false);
  // Once the visitor has turned the card, it no longer turns by itself
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!seen || touched) {
      return;
    }
    const id = window.setTimeout(() => setNext(true), 1100);
    return () => window.clearTimeout(id);
  }, [seen, touched]);

  // The wave runs forwards to 2027 and back, eased, to 2026
  const turn = () => {
    setTouched(true);
    setNext((shown) => !shown);
  };

  const replay = () => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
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
          <a className="u26-btn u26-btn--room" href="#room">
            <span aria-hidden="true" className="u26-btn-gem" />
            Enter my room
          </a>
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
