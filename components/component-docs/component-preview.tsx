"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DEMOS } from "./demos";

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
    <Tabs className="gap-3" defaultValue="preview">
      <TabsList>
        <TabsTrigger value="preview">Preview</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
      </TabsList>
      <TabsContent value="preview">
        <div
          className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border bg-background p-6 sm:p-10"
          data-slot="component-preview"
          style={{ minHeight }}
        >
          {Demo ? <Demo /> : null}
        </div>
      </TabsContent>
      <TabsContent value="code">{code}</TabsContent>
    </Tabs>
  );
}
