"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useState } from "react";

/* The parts of the site nobody needs in the first second: toasts, sounds,
   the seasonal snow, easter eggs, the live stream float, the open source
   note and the tools for browser agents. None of them draws anything when a
   page opens, so their code loads after the page has settled, in three
   small steps, and never competes with the first paint or with making the
   page respond. A tap, a key or a scroll brings them all in at once. */

const SileoToaster = dynamic(
  () => import("@/components/SileoToaster").then((m) => m.SileoToaster),
  { ssr: false }
);
const SiteSounds = dynamic(
  () =>
    import("@/components/site-sounds/site-sounds").then((m) => m.SiteSounds),
  { ssr: false }
);
const SeasonalEffects = dynamic(
  () => import("@/components/seasonal-effects").then((m) => m.SeasonalEffects),
  { ssr: false }
);
const EasterEggs = dynamic(
  () => import("@/components/easter-eggs/EasterEggs").then((m) => m.EasterEggs),
  { ssr: false }
);
const OpenSourceToast = dynamic(
  () => import("@/components/open-source-toast").then((m) => m.OpenSourceToast),
  { ssr: false }
);
const YouTubeLiveFloat = dynamic(
  () => import("@/components/YouTubeLiveFloat").then((m) => m.YouTubeLiveFloat),
  { ssr: false }
);
const WebMCPProvider = dynamic(
  () => import("@/components/WebMCPProvider").then((m) => m.WebMCPProvider),
  { ssr: false }
);

const LAST_STEP = 3;
const URGENT = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** Runs `run` once the browser has a quiet moment, and gives a way to call
    it off */
function whenIdle(run: () => void) {
  const w = window as IdleWindow;
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(run, { timeout: 4000 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(run, 600);
  return () => window.clearTimeout(id);
}

export function DeferredExtras() {
  const [step, setStep] = useState(0);

  // One step per quiet moment, starting once the page has loaded
  useEffect(() => {
    if (step >= LAST_STEP) {
      return;
    }
    let cancel: () => void = () => undefined;
    const next = () => {
      cancel = whenIdle(() => setStep((s) => Math.min(s + 1, LAST_STEP)));
    };
    if (document.readyState === "complete") {
      next();
    } else {
      window.addEventListener("load", next, { once: true });
    }
    return () => {
      window.removeEventListener("load", next);
      cancel();
    };
  }, [step]);

  // Someone is using the page: everything now
  useEffect(() => {
    const all = () => setStep(LAST_STEP);
    for (const type of URGENT) {
      window.addEventListener(type, all, { once: true, passive: true });
    }
    return () => {
      for (const type of URGENT) {
        window.removeEventListener(type, all);
      }
    };
  }, []);

  return (
    <>
      {step >= 1 && (
        <>
          <SileoToaster />
          <SiteSounds />
        </>
      )}
      {step >= 2 && <SeasonalEffects />}
      {step >= LAST_STEP && (
        <>
          <EasterEggs />
          <OpenSourceToast />
          <Suspense>
            <YouTubeLiveFloat />
          </Suspense>
          <WebMCPProvider />
        </>
      )}
    </>
  );
}
