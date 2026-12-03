"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { DEMOS } from "./demos";
import { DocTabs } from "./doc-tabs";

// The Preview and Code tabs at the top of a component page. The code is
// highlighted on the server and passed in as a node.
export function ComponentPreview({
  name,
  code,
  minHeight = 320,
  bleed = false,
}: {
  name: string;
  code: ReactNode;
  minHeight?: number;
  /** The demo fills the box edge to edge, with no padding round it */
  bleed?: boolean;
}) {
  const Demo = DEMOS[name];
  return (
    <DocTabs
      tabs={[
        {
          value: "preview",
          label: "Preview",
          content: (
            <div
              className={cn(
                "relative flex w-full items-center justify-center overflow-hidden rounded-2xl bg-muted/50",
                !bleed && "p-6 sm:p-10"
              )}
              data-slot="component-preview"
              style={{ minHeight }}
            >
              {Demo ? <Demo /> : null}
            </div>
          ),
        },
        { value: "code", label: "Code", content: code },
      ]}
    />
  );
}
