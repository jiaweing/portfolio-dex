import { pageLabel, position } from "@/lib/all-sites/format";
import type { TopRow } from "@/lib/all-sites/types";
import { shortCount } from "@/lib/site-stats-format";
import { SourceDot } from "./sources";

/* The searches and pages that brought the most Google clicks. */

function List({
  title,
  rows,
  label,
}: {
  title: string;
  rows: TopRow[];
  label: (key: string) => string;
}) {
  if (!rows.length) {
    return null;
  }
  return (
    <section className="min-w-0 space-y-2">
      <h3 className="flex items-center gap-1.5 font-medium text-sm">
        <SourceDot source="gsc" />
        {title}
      </h3>
      <div className="rounded-xl bg-muted/40 py-1">
        <div className="flex justify-between gap-3 px-3 py-1 text-muted-foreground text-xs">
          <span>clicks, impressions, position</span>
        </div>
        <ol>
          {rows.map((r) => (
            <li
              className="flex items-baseline justify-between gap-3 px-3 py-1.5 text-sm"
              key={r.key}
            >
              <span className="min-w-0 truncate" title={r.key}>
                {label(r.key)}
              </span>
              <span className="shrink-0 text-muted-foreground text-xs tabular-nums">
                <span className="text-foreground">{shortCount(r.clicks)}</span>
                {" · "}
                {shortCount(r.impressions)}
                {r.position > 0 && ` · ${position(r.position)}`}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function SearchLists({
  queries,
  pages,
}: {
  queries: TopRow[];
  pages: TopRow[];
}) {
  if (!(queries.length || pages.length)) {
    return null;
  }
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <List label={(k) => k} rows={queries} title="Top Google searches" />
      <List label={pageLabel} rows={pages} title="Top pages from Google" />
    </div>
  );
}
