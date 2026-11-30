import { MONTH_INITIALS, MONTH_SHORT } from "@/lib/format";
import type { Vars } from "./parts";

/* A bar for each month from January, as tall as its share of `max`, never
   shorter than `floor` percent, with the month's initial under it. The bar
   that reaches `max` is the peak. The TV set's posts and the token climb
   both draw one; their own sheets style it. */
export function MonthBars({
  values,
  max,
  floor,
  label,
  describe,
  className,
}: {
  values: readonly number[];
  max: number;
  floor: number;
  /** What the list shows, for assistive technology */
  label: string;
  /** How one month reads out, by its index */
  describe: (month: number, value: number) => string;
  className: string;
}) {
  const peak = values.indexOf(max);
  return (
    <ol aria-label={label} className={className}>
      {values.map((value, i) => {
        const vars: Vars = {
          "--h": `${Math.max(floor, (value / max) * 100)}%`,
          "--i": i,
        };
        return (
          <li
            aria-label={describe(i, value)}
            data-peak={i === peak}
            key={MONTH_SHORT[i]}
            style={vars}
          >
            <i aria-hidden="true" />
            <span aria-hidden="true">{MONTH_INITIALS[i]}</span>
          </li>
        );
      })}
    </ol>
  );
}
