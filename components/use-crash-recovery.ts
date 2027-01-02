"use client";

import { useEffect } from "react";

import { useErrorId } from "@/components/error-reference";
import { BUILD_ID } from "@/lib/build-id";
import { claimCrashReload, isBrokenCodeError } from "@/lib/crash-recovery";
import { reportClientError } from "@/lib/error-report";

/**
 * What both error screens do with a crash: report it, then load the page
 * again once when its code is broken (lib/crash-recovery.ts).
 * @param retry draws the page again in place, enough for any other error
 */
export function useCrashRecovery(
  error: Error & { digest?: string },
  retry?: () => void
): { errorId: string | null; tryAgain: () => void } {
  const errorId = useErrorId(error);

  useEffect(() => {
    if (!errorId) {
      return;
    }
    const reloading = claimCrashReload(error, {
      build: BUILD_ID,
      marks: () => window.sessionStorage,
      online: navigator.onLine,
    });
    // Sent first: the request outlives the page (keepalive)
    reportClientError({ error, errorId, kind: "render", reloading });
    if (reloading) {
      window.location.reload();
    }
  }, [error, errorId]);

  const tryAgain = () => {
    if (!retry || isBrokenCodeError(error)) {
      window.location.reload();
      return;
    }
    retry();
  };

  return { errorId, tryAgain };
}
