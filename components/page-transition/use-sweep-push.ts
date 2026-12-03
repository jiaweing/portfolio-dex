"use client";

import { useGlimm } from "glimm/next";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { sweepPath } from "./should-sweep";

/** router.push with the page sweep, for page changes started from code
    (search, the wheel menu). An address that is not another page of the
    site goes through the router as before, with no sweep. */
export function useSweepPush() {
  const router = useRouter();
  const { sweep } = useGlimm();

  return useCallback(
    (href: string) => {
      const path = sweepPath(href, window.location);
      if (path) {
        sweep(() => router.push(path));
      } else {
        router.push(href);
      }
    },
    [router, sweep]
  );
}
