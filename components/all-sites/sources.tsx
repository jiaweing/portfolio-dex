import type { SourceId } from "@/lib/all-sites/types";

/* How each source is named and coloured everywhere in the view. The unit
   is part of the name, because the three count different things. */

export const SOURCES: Record<
  SourceId,
  { name: string; unit: string; color: string }
> = {
  plausible: { name: "Plausible", unit: "visitors", color: "#5850ec" },
  cloudflare: { name: "Cloudflare", unit: "visits", color: "#f38020" },
  gsc: { name: "Google Search", unit: "clicks", color: "#1a73e8" },
};

export function SourceDot({ source }: { source: SourceId }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2 shrink-0 rounded-full"
      style={{ backgroundColor: SOURCES[source].color }}
    />
  );
}
