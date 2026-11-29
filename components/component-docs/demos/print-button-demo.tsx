import { ArrowRight, Sparkles } from "lucide-react";
import { PrintButton } from "@/registry/jiaweing/print-button/print-button";

export default function PrintButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <PrintButton>Paper</PrintButton>
      <PrintButton tone="lime">
        Start <ArrowRight />
      </PrintButton>
      <PrintButton tone="pink">Pink</PrintButton>
      <PrintButton size="sm" tone="cyan">
        Small
      </PrintButton>
      <PrintButton aria-label="Sparkle" size="icon" tone="amber">
        <Sparkles />
      </PrintButton>
      <PrintButton size="lg" tone="foil">
        Foil
      </PrintButton>
    </div>
  );
}
