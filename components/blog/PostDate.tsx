import { formatDate } from "date-fns";
import { postDay } from "@/lib/content-values";

interface PostDateProps {
  date?: string;
}

export function PostDate({ date }: PostDateProps) {
  if (!date) return null;

  return (
    <time dateTime={date}>{formatDate(postDay(date), "MMMM d, yyyy")}</time>
  );
}
