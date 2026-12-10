import { formatDate } from "date-fns";
import { postDay } from "@/lib/content-values";

/** The day of the month in a small square, for post rows grouped by month */
export function PostDayBadge({ date }: { date: string }) {
  return (
    <time
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded border font-medium text-xs tabular-nums"
      dateTime={date}
    >
      {formatDate(postDay(date), "d")}
    </time>
  );
}
