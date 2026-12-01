import { type RefObject, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";

/** Takes a Distortion Wave's first pictures once its stage comes close to
    the screen, when the browser is next idle, rather than while the page is
    still loading. Pair it with `prewarm={false}` on the wave. */
export function useWarmWhenNear(
  stage: RefObject<Element | null>,
  wave: RefObject<{ prepare: () => Promise<void> } | null>
) {
  useEffect(() => {
    const el = stage.current;
    if (!el) {
      return;
    }
    let timer = 0;
    let idle = 0;
    const warm = () => {
      wave.current?.prepare().catch(() => undefined);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) {
          return;
        }
        io.disconnect();
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(warm, { timeout: 600 });
        } else {
          timer = window.setTimeout(warm, 1);
        }
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      if (idle) {
        window.cancelIdleCallback(idle);
      }
    };
  }, [stage, wave]);
}

/** True once the element has scrolled into view; it never goes back */
export function useSeen<T extends Element>(amount = 0.25) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) {
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: amount }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [amount, seen]);
  return [ref, seen] as const;
}

/** Counts from 0 to `to` over `duration` ms once `start` turns true, eased
    by `ease` (keep it a stable function), or jumps straight there for a
    visitor who asks for less motion. Returns the count and whether it has
    finished. */
export function useCountUp(
  to: number,
  start: boolean,
  duration: number,
  ease: (t: number) => number
) {
  const [value, setValue] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!start) {
      return;
    }
    if (prefersReducedMotion()) {
      setValue(to);
      setDone(true);
      return;
    }
    let frame = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - begin) / duration);
      setValue(Math.round(to * ease(t)));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDone(true);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, to, duration, ease]);
  return [value, done] as const;
}

/** A switch that turns itself on `delay` ms after `ready` turns true, so
    nobody misses what it shows, unless the visitor has used it first. Once
    they have, it only moves when they set it. */
export function useAutoSwitch(ready: boolean, delay: number) {
  const [on, setOn] = useState(false);
  const touched = useRef(false);
  useEffect(() => {
    if (!ready || on || touched.current) {
      return;
    }
    const id = window.setTimeout(() => {
      if (!touched.current) {
        setOn(true);
      }
    }, delay);
    return () => window.clearTimeout(id);
  }, [ready, on, delay]);
  const set = (next: boolean) => {
    touched.current = true;
    setOn(next);
  };
  return [on, set] as const;
}
