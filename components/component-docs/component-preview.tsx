"use client";

import type { ReactNode } from "react";
import { DEMOS } from "./demos";
import { DocTabs } from "./doc-tabs";

// The Preview and Code tabs at the top of a component page. The code is
// highlighted on the server and passed in as a node.
export function ComponentPreview({
  name,
  code,
  minHeight = 320,
}: {
  name: string;
  code: ReactNode;
  minHeight?: number;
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
              className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border bg-background p-6 sm:p-10"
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
