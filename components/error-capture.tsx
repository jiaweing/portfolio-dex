"use client";

import { useEffect } from "react";

import {
  errorMessage,
  isForeignError,
  reportClientError,
} from "@/lib/error-report";
import { newErrorId } from "@/lib/tracing";

/**
 * Reports errors no screen showed: an uncaught error or a promise nobody
 * caught, with its stack (lib/error-report.ts). Errors of other sites'
 * scripts and of browser extensions are left out. Draws nothing.
 */
export function ErrorCapture() {
  useEffect(() => {
    const origin = window.location.origin;

    const onError = (event: ErrorEvent) => {
      const error = event.error as unknown;
      const facts = {
        filename: event.filename,
        message: event.message,
        stack: error instanceof Error ? error.stack : undefined,
      };
      if (isForeignError(facts, origin)) {
        return;
      }
      reportClientError({
        error,
        errorId: newErrorId(),
        kind: "error",
        message: error instanceof Error ? undefined : event.message,
      });
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason as unknown;
      const facts = {
        message: errorMessage(reason),
        stack: reason instanceof Error ? reason.stack : undefined,
      };
      if (isForeignError(facts, origin)) {
        return;
      }
      reportClientError({
        error: reason,
        errorId: newErrorId(),
        kind: "rejection",
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
