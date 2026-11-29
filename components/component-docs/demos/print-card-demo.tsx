import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import {
  PrintCard,
  PrintCardContent,
  PrintCardDescription,
  PrintCardFooter,
  PrintCardHeader,
  PrintCardTitle,
  PrintTag,
} from "@/registry/jiaweing/print-card/print-card";

export default function PrintCardDemo() {
  return (
    <PrintCard className="mt-4 w-full max-w-sm">
      <PrintTag className="-mt-9 -ml-2" tone="lime">
        Patch 2.1
      </PrintTag>
      <PrintCardHeader>
        <PrintCardTitle>Patch notes</PrintCardTitle>
        <PrintCardDescription>What changed this week</PrintCardDescription>
      </PrintCardHeader>
      <PrintCardContent>
        <ul className="list-disc space-y-1 pl-5">
          <li>Faster search across every page</li>
          <li>A new dark print for late nights</li>
          <li>Fewer bugs, probably</li>
        </ul>
      </PrintCardContent>
      <PrintCardFooter>
        <PrintButton size="sm" tone="cyan">
          Read more
        </PrintButton>
        <PrintTag tilt={3} tone="foil">
          Rare
        </PrintTag>
      </PrintCardFooter>
    </PrintCard>
  );
}
