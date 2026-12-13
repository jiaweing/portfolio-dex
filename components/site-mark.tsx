import {
  MARK_BRIDGE,
  MARK_HAIR,
  MARK_LENSES,
  MARK_VIEWBOX,
} from "@/lib/site-mark";
import { cn } from "@/lib/utils";

/** The logo in the colour of the text around it */
export function SiteMark({ className }: { className?: string }) {
  return (
    <svg
      className={cn("fill-current", className)}
      viewBox={MARK_VIEWBOX}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>Jia Wei Ng</title>
      <path
        d={MARK_HAIR}
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth={8}
      />
      <path d={MARK_LENSES} fillRule="evenodd" />
      <path d={MARK_BRIDGE} />
    </svg>
  );
}
