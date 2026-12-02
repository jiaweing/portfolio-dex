import { Frame, FramePanel } from "@/components/ui/frame";
import { cn } from "@/lib/utils";
import { CopyButton } from "./copy-button";

// A highlighted code block on one soft fill: no inner panel, so no ring.
// html comes from highlightSnippet in lib/shiki.ts on the server.
export function CodeBlock({
  html,
  code,
  title,
  className,
  maxHeight,
}: {
  html: string;
  code: string;
  /** A file name or language shown in the header */
  title?: string;
  className?: string;
  /** Caps the height, for long files */
  maxHeight?: number;
}) {
  return (
    <Frame className={cn("min-w-0", className)}>
      <div className="flex items-center justify-between gap-2 py-1 pr-1 pl-4">
        <span className="truncate font-mono text-muted-foreground text-xs">
          {title}
        </span>
        <CopyButton value={code} />
      </div>
      <FramePanel className="overflow-hidden border-0 bg-transparent p-0 shadow-none before:hidden">
        <div
          className="overflow-auto px-4 pt-1 pb-4 text-[13px] leading-relaxed [&_code]:font-mono [&_pre]:m-0! [&_pre]:bg-transparent! [&_pre]:p-0!"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Shiki output generated on the server from our own source files
          dangerouslySetInnerHTML={{ __html: html }}
          style={maxHeight ? { maxHeight } : undefined}
        />
      </FramePanel>
    </Frame>
  );
}
