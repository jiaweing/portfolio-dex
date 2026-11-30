"use client";

import { useEffect, useState } from "react";
import {
  LIVE_POLL_MS,
  LIVE_STATUS_URL,
  type LiveStatus,
  liveDurationLabel,
  OFFLINE_STATUS,
} from "@/lib/youtube-live";

// Polls the live endpoint while `skip` is false. `onStatus` runs after each
// successful fetch; a new `onStatus` identity restarts the polling.
export function useLiveStatus(
  skip = false,
  onStatus?: (status: LiveStatus) => void
) {
  const [status, setStatus] = useState<LiveStatus>(OFFLINE_STATUS);

  useEffect(() => {
    if (skip) {
      return;
    }
    const check = async () => {
      try {
        const res = await fetch(LIVE_STATUS_URL);
        if (res.ok) {
          const data: LiveStatus = await res.json();
          setStatus(data);
          onStatus?.(data);
        }
      } catch {
        // ignore
      }
    };
    check();
    const interval = setInterval(check, LIVE_POLL_MS);
    return () => clearInterval(interval);
  }, [skip, onStatus]);

  return status;
}

// "1h 5m" style label for a running stream, refreshed every minute.
export function useLiveDuration(startedAt: string | null) {
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!startedAt) {
      return;
    }
    const compute = () => setLabel(liveDurationLabel(startedAt));
    compute();
    const id = setInterval(compute, 60_000);
    return () => clearInterval(id);
  }, [startedAt]);

  return label;
}
