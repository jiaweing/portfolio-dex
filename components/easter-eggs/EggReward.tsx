"use client";

import { Check, Copy, Trophy } from "lucide-react";
import { useState } from "react";
import { copied as copiedCue } from "@/components/site-sounds/cue";
import { getRewardCode, REWARD_URL } from "@/lib/easter-eggs";

export function RewardCode() {
  const [copied, setCopied] = useState(false);
  const code = getRewardCode();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      copiedCue();
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked, the code is still visible
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        aria-label={`Copy code ${code}`}
        className="flex flex-1 items-center justify-between rounded-2xl bg-muted px-3 py-2 font-medium text-sm tabular-nums tracking-widest transition-colors hover:bg-accent"
        onClick={copy}
        type="button"
      >
        {code}
        {copied ? (
          <Check className="size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
      <a
        className="rounded-2xl bg-foreground px-3 py-2 font-medium text-background text-sm transition-opacity hover:opacity-80"
        href={REWARD_URL}
        rel="noopener noreferrer"
        target="_blank"
      >
        ryuhq.com
      </a>
    </div>
  );
}

export function RewardCard() {
  return (
    <div className="rounded-2xl bg-muted/50 p-3 text-sm">
      <p className="flex items-center gap-1.5 font-medium">
        <Trophy className="size-4" />
        You found them all
      </p>
      <p className="mt-0.5 mb-3 text-muted-foreground text-xs">
        10% off Ryu. Enter this code at checkout.
      </p>
      <RewardCode />
    </div>
  );
}
