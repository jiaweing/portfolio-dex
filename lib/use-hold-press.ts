import { useCallback, useEffect, useRef } from "react";

/**
 * Press and hold: `start` arms a timer that calls `onHold` after `ms`, and
 * `cancel` disarms it. Pressing again restarts the wait, and unmounting
 * disarms it.
 */
export function useHoldPress(ms: number, onHold: () => void) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  const start = useCallback(() => {
    cancel();
    timer.current = setTimeout(onHold, ms);
  }, [cancel, ms, onHold]);

  useEffect(() => cancel, [cancel]);

  return { start, cancel };
}
