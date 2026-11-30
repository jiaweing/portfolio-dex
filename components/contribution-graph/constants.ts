import { MONTH_SHORT, WEEKDAY_SHORT } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Labels } from "./types";

export const DEFAULT_LABELS: Labels = {
  months: MONTH_SHORT,
  weekdays: WEEKDAY_SHORT,
  totalCount: "{{count}} activities in {{year}}",
  legend: {
    less: "Less",
    more: "More",
  },
};

export const THEME = cn(
  'data-[level="0"]:fill-muted-foreground/5',
  'data-[level="1"]:fill-muted-foreground/20',
  'data-[level="2"]:fill-muted-foreground/40',
  'data-[level="3"]:fill-muted-foreground/60',
  'data-[level="4"]:fill-muted-foreground/80'
);
