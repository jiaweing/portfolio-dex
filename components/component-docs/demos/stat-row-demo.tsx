import Link from "next/link";
import { StatChip } from "@/registry/jiaweing/stat-row/stat-chip";
import { StatRow } from "@/registry/jiaweing/stat-row/stat-row";

// jiaweing.com's own numbers, as read off its Plausible dashboard on
// 1 Dec 2026 (the saved figures in lib/plausible.ts)
const YEAR = { visitors: 24_300, visits: 25_000, pageviews: 32_000 };
const LAST_30 = { visitors: 3888, pageviews: 4167 };
const VISIT_SECONDS = 31;
const PEAK = { month: "July 2026", visitors: 9000 };
const FROM_GOOGLE = 8900;
const TOP_POST = {
  path: "/blog/hermes-agent-openclaw-killer",
  title: "Hermes Agent: OpenClaw Killer?",
};

/** 24300 reads "24.3k", the way the site's header writes it */
function short(count: number) {
  if (count < 1000) {
    return String(Math.round(count));
  }
  const thousands = Math.round(count / 100) / 10;
  return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
}

export default function StatRowDemo() {
  const year = short(YEAR.visitors);
  return (
    <div className="w-full max-w-2xl rounded-3xl bg-card p-5 shadow-sm sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="font-semibold text-sm">
          jiaweing.com{" "}
          <span className="font-normal text-muted-foreground">
            in the last 12 months
          </span>
        </p>
        <StatChip
          align="end"
          caption="as of 1 Dec 2026"
          groups={[
            {
              title: "last 12 months",
              items: [
                { value: year, label: "visitors" },
                { value: short(YEAR.visits), label: "visits" },
                { value: short(YEAR.pageviews), label: "pageviews" },
                { value: `${VISIT_SECONDS}s`, label: "average visit" },
              ],
            },
            {
              title: "last 30 days",
              items: [
                { value: short(LAST_30.visitors), label: "visitors" },
                { value: short(LAST_30.pageviews), label: "pageviews" },
              ],
            },
          ]}
          heading="this site"
          label={`${year} visitors in the last 12 months. Show site stats`}
          notes={[
            {
              label: "Busiest month",
              value: `${PEAK.month}, ${short(PEAK.visitors)}`,
            },
            { label: "From Google", value: short(FROM_GOOGLE) },
            {
              label: "Most read",
              value: (
                <Link
                  className="underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground"
                  href={TOP_POST.path}
                >
                  {TOP_POST.title}
                </Link>
              ),
            },
          ]}
          value={year}
        />
      </div>
      <StatRow
        items={[
          { value: short(YEAR.visitors / 12), label: "visitors a month" },
          { value: short(YEAR.pageviews / 12), label: "pageviews a month" },
          { value: year, label: "visitors in a year" },
          { value: short(YEAR.pageviews), label: "pageviews in a year" },
        ]}
      />
    </div>
  );
}
