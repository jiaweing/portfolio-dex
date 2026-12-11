import { bytes, percent, position } from "@/lib/all-sites/format";
import type { AllSitesStats, SiteRow } from "@/lib/all-sites/types";
import { shortCount } from "@/lib/site-stats-format";
import { SOURCES, SourceDot } from "./sources";

/* One card per source that answered, side by side. Each card names what
   its number counts, so a visitor is never read as a visit or a click. */

const COLUMNS: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
};

interface Line {
  label: string;
  value: string;
}

function Card({
  source,
  big,
  lines,
}: {
  source: keyof typeof SOURCES;
  big: number;
  lines: Line[];
}) {
  const s = SOURCES[source];
  return (
    <div className="space-y-2 rounded-xl bg-muted/40 p-4">
      <p className="flex items-center gap-1.5 text-muted-foreground text-xs">
        <SourceDot source={source} />
        {s.name}
      </p>
      <p>
        <span
          className="font-semibold text-2xl tabular-nums leading-none"
          title={big.toLocaleString()}
        >
          {shortCount(big)}
        </span>{" "}
        <span className="text-muted-foreground text-xs">{s.unit}</span>
      </p>
      <dl className="space-y-0.5 text-xs">
        {lines.map((line) => (
          <div className="flex justify-between gap-3" key={line.label}>
            <dt className="text-muted-foreground">{line.label}</dt>
            <dd className="tabular-nums">{line.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function SourceCards({ stats }: { stats: AllSitesStats }) {
  const row: SiteRow | undefined = stats.site
    ? stats.sites.find((s) => s.host === stats.site)
    : undefined;
  const p = row ? row.plausible : stats.totals.plausible;
  const c = row ? row.cloudflare : stats.totals.cloudflare;
  const g = row ? row.gsc : stats.totals.gsc;
  const zones = row ? undefined : stats.totals.zones;

  const cards = [
    p && (
      <Card
        big={p.visitors}
        key="plausible"
        lines={[
          { label: "visits", value: shortCount(p.visits) },
          { label: "pageviews", value: shortCount(p.pageviews) },
        ]}
        source="plausible"
      />
    ),
    c && (
      <Card
        big={c.visits}
        key="cloudflare"
        lines={[
          { label: "page views", value: shortCount(c.pageviews) },
          ...(zones
            ? [
                { label: "all requests", value: shortCount(zones.requests) },
                { label: "data served", value: bytes(zones.bytes) },
              ]
            : []),
        ]}
        source="cloudflare"
      />
    ),
    g && (
      <Card
        big={g.clicks}
        key="gsc"
        lines={[
          { label: "impressions", value: shortCount(g.impressions) },
          { label: "click rate", value: percent(g.ctr) },
          ...(g.position > 0
            ? [{ label: "average position", value: position(g.position) }]
            : []),
        ]}
        source="gsc"
      />
    ),
  ].filter(Boolean);

  return (
    <div
      className={`grid gap-2 ${COLUMNS[cards.length] ?? "sm:grid-cols-3"}`}
      data-site-chrome="all-sites-cards"
    >
      {cards}
    </div>
  );
}
