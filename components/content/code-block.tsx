"use client";

import { Check, Copy } from "lucide-react";
import React from "react";
import { sileo } from "sileo";
import { copied } from "@/components/site-sounds/cue";
import { Frame, FramePanel } from "@/components/ui/frame";

export function CodeBlock({
  code,
  language,
  highlightedHtml,
}: {
  code: string;
  language: string;
  highlightedHtml?: string;
}) {
  const [didCopy, setDidCopy] = React.useState(false);

  const handleCopyCode = React.useCallback(async () => {
    await navigator.clipboard.writeText(code);
    setDidCopy(true);
    copied();
    sileo.success({
      title: "Copied to clipboard",
      description: "Code block copied successfully",
    });
    window.setTimeout(() => setDidCopy(false), 1500);
  }, [code]);

  const isMermaid = language.toLowerCase() === "mermaid";

  return (
    <Frame className="my-4">
      <div className="flex items-center justify-between gap-2 px-4 py-2">
        <div className="font-mono text-muted-foreground text-xs">
          {language && language !== "plain text" ? language : "plain text"}
        </div>
        <button
          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={handleCopyCode}
          type="button"
        >
          {didCopy ? (
            <Check className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </button>
      </div>
      <FramePanel className="overflow-hidden p-0">
        {isMermaid ? (
          <MermaidDiagram code={code} />
        ) : highlightedHtml ? (
          <div
            className="[&_pre]:!m-0 [&_pre]:!bg-transparent [&_pre]:!p-0 overflow-x-auto p-4 text-sm [&_code]:font-mono"
            // biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki output is safe server-generated HTML
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        ) : (
          <pre className="!my-0 overflow-x-auto bg-transparent p-4 text-foreground text-sm">
            <code className="font-mono">{code}</code>
          </pre>
        )}
      </FramePanel>
    </Frame>
  );
}

function MermaidDiagram({ code }: { code: string }) {
  const [failed, setFailed] = React.useState(false);
  const encoded = React.useMemo(() => {
    const utf8 = encodeURIComponent(code).replace(/%([0-9A-F]{2})/g, (_, p1) =>
      String.fromCharCode(Number.parseInt(p1, 16))
    );
    // URL-safe base64: a "/" in plain base64 breaks the mermaid.ink path (404).
    return btoa(utf8)
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  }, [code]);

  if (failed) {
    return (
      <div className="p-4 text-destructive text-sm">
        Failed to render Mermaid diagram.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto p-4">
      <img
        alt="Mermaid diagram"
        className="h-auto w-full rounded-md"
        onError={() => setFailed(true)}
        src={`https://mermaid.ink/svg/${encoded}`}
      />
    </div>
  );
}
