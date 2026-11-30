"use client";

import type { ReactNode } from "react";
import { DocTabs } from "./doc-tabs";

// CLI or manual install, like the shadcn docs. Both panels are rendered on
// the server and passed in.
export function InstallTabs({
  cli,
  manual,
}: {
  cli: ReactNode;
  manual: ReactNode;
}) {
  return (
    <DocTabs
      tabs={[
        { value: "cli", label: "CLI", content: cli },
        { value: "manual", label: "Manual", content: manual },
      ]}
    />
  );
}
