"use client";

import { useState } from "react";
import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import {
  PrintCard,
  PrintCardDescription,
  PrintCardFooter,
  PrintCardHeader,
  PrintCardTitle,
  PrintTag,
} from "@/registry/jiaweing/print-card/print-card";
import { Confetti } from "@/registry/jiaweing/room/confetti";
import { Bleed, type ChipOption, Chips } from "./room-parts/bits";

type Amount = "handful" | "throw" | "downpour";
type Paper = "inks" | "gold" | "ice";

const AMOUNTS: ChipOption<Amount>[] = [
  { value: "handful", label: "A handful" },
  { value: "throw", label: "A throw" },
  { value: "downpour", label: "A downpour" },
];
const COUNT: Record<Amount, number> = {
  handful: 40,
  throw: 110,
  downpour: 280,
};

const PAPERS: ChipOption<Paper>[] = [
  { value: "inks", label: "Seven inks" },
  { value: "gold", label: "Gold" },
  { value: "ice", label: "Ice" },
];
/** Left out, the scraps come in the seven inks of the room */
const COLORS: Record<Paper, string[] | undefined> = {
  inks: undefined,
  gold: [
    "oklch(0.831 0.139 72)",
    "oklch(0.9 0.13 92)",
    "oklch(0.74 0.15 58)",
    "oklch(0.97 0.04 95)",
  ],
  ice: [
    "oklch(0.878 0.138 202.9)",
    "oklch(0.649 0.189 276)",
    "oklch(0.8 0.1 240)",
    "oklch(0.98 0.01 230)",
  ],
};

export default function ConfettiDemo() {
  const [throws, setThrows] = useState(0);
  const [amount, setAmount] = useState<Amount>("throw");
  const [paper, setPaper] = useState<Paper>("inks");

  return (
    <Bleed className="flex min-h-[26rem] flex-col items-center justify-center gap-7 px-6 py-10">
      {/* Halftone dots, like the paper the rest of the site is printed on */}
      <div
        aria-hidden
        className="absolute inset-0 text-foreground/[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle, currentColor 1.5px, transparent 2px)",
          backgroundSize: "18px 18px",
        }}
      />

      <PrintCard className="relative w-full max-w-sm">
        <PrintTag className="-mt-9 -ml-2" tone="lime">
          Done
        </PrintTag>
        <PrintCardHeader>
          <PrintCardTitle>That deserves confetti</PrintCardTitle>
          <PrintCardDescription>
            Scraps of paper fall from the top edge of whatever box it is in,
            spinning and swaying on the way down.
          </PrintCardDescription>
        </PrintCardHeader>
        <PrintCardFooter>
          <PrintButton
            data-demo-fire
            onClick={() => setThrows((n) => n + 1)}
            tone="pink"
          >
            Celebrate
          </PrintButton>
          <span className="text-[var(--print-fg-dim)] text-sm tabular-nums">
            {throws === 0 ? "Go on" : `Thrown ${throws}`}
          </span>
        </PrintCardFooter>
      </PrintCard>

      <div className="relative flex flex-col items-center gap-2">
        <Chips
          className="justify-center"
          label="How much"
          onChange={setAmount}
          options={AMOUNTS}
          value={amount}
        />
        <Chips
          className="justify-center"
          label="Colours"
          onChange={setPaper}
          options={PAPERS}
          value={paper}
        />
      </div>

      <Confetti colors={COLORS[paper]} count={COUNT[amount]} trigger={throws} />
    </Bleed>
  );
}
