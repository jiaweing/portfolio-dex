import Link from "next/link";
import { getSiteStats, shortCount } from "@/lib/plausible";

/* A quiet line of the site's own visitor numbers for the landing page, from
   Plausible (saved numbers unless the server can read it live). */

export async function SiteVisitors() {
  const s = await getSiteStats();
  const items = [
    { value: shortCount(s.visitors), label: "visitors" },
    { value: shortCount(s.visits), label: "visits" },
    { value: shortCount(s.pageviews), label: "pageviews" },
    { value: `${s.visitSeconds}s`, label: "average visit" },
  ];

  return (
    <section aria-labelledby="site-visitors-title" className="mt-16">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h3 className="font-semibold" id="site-visitors-title">
          this site
        </h3>
        <p className="text-muted-foreground text-xs">{s.label}</p>
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-border/60 border-y py-5 sm:grid-cols-4">
        {items.map((item) => (
          <div key={item.label}>
            <dt className="text-muted-foreground text-xs">{item.label}</dt>
            <dd className="mt-1 font-semibold text-2xl text-foreground tabular-nums leading-none">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-muted-foreground text-sm leading-relaxed">
        {s.peak.visitors > 0 ? (
          <>
            Busiest in {s.peak.month}, with about{" "}
            <span className="text-foreground tabular-nums">
              {shortCount(s.peak.visitors)}
            </span>{" "}
            visitors.{" "}
          </>
        ) : null}
        {s.google > 0 ? (
          <>
            Google sent{" "}
            <span className="text-foreground tabular-nums">
              {shortCount(s.google)}
            </span>
            .{" "}
          </>
        ) : null}
        {s.topPost.path ? (
          <>
            Most read:{" "}
            <Link
              className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
              href={s.topPost.path}
            >
              {s.topPost.title ?? s.topPost.path}
            </Link>{" "}
            ({shortCount(s.topPost.visitors)}).
          </>
        ) : null}
      </p>
    </section>
  );
}
