import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Error check",
  robots: { index: false, follow: false },
};

/**
 * Fails on purpose, every time, so the error screen (app/error.tsx) and the
 * server's log line for it (instrumentation.ts) can be checked on the live
 * site after a deploy.
 */
export default function ErrorCheck(): never {
  throw new Error("Error check: this page fails on purpose");
}
