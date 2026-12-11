import calendar from "@/data/contributions-2026.json";
import { ContributionsBand } from "@/registry/jiaweing/contributions-band/contributions-band";

// The calendar was saved on 30 Nov 2026, so the empty December is left off
const days = calendar.filter((day) => day.date <= "2026-11-30");
const total = days.reduce((sum, day) => sum + day.count, 0);

// The green of the band on the home page, at the five strengths it uses there
const GREEN = [0.04, 0.18, 0.35, 0.52, 0.7].map(
  (alpha) => `rgb(34 197 94 / ${alpha})`
);

export default function ContributionsBandDemo() {
  return (
    <div className="w-full">
      <p className="mb-6 text-center text-muted-foreground text-sm">
        <span className="font-semibold text-foreground tabular-nums">
          {total.toLocaleString("en-US")}
        </span>{" "}
        contributions on GitHub, 1 Jan to 30 Nov 2026
      </p>
      <ContributionsBand colors={GREEN} days={days} fade />
      <p className="mt-5 text-center text-muted-foreground text-xs">
        Hover a square, or tap one, to read its day.
      </p>
    </div>
  );
}
