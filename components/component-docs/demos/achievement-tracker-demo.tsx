"use client";

import {
  AchievementTracker,
  useAchievements,
} from "@/registry/jiaweing/achievement-tracker/achievement-tracker";

const ACHIEVEMENTS = [
  {
    id: "first-click",
    name: "First steps",
    hint: "Press the button below",
    description: "You pressed the button",
  },
  {
    id: "double",
    name: "Encore",
    hint: "Press it again",
    description: "Twice is a habit",
  },
  {
    id: "night",
    name: "Night owl",
    hint: "Visit after midnight",
    group: "Bonus",
  },
];

export default function AchievementTrackerDemo() {
  const { found, unlock, reset } = useAchievements(
    "registry-demo-achievements"
  );
  return (
    <div className="flex flex-col items-center gap-4">
      <AchievementTracker
        achievements={ACHIEVEMENTS}
        align="center"
        className="border"
        found={found}
        note="Find all three for a surprise."
        reward={<p className="font-medium text-sm">You found them all.</p>}
        title="Achievements"
      />
      <div className="flex gap-2">
        <button
          className="rounded-full bg-foreground px-3 py-1.5 font-medium text-background text-xs"
          onClick={() => {
            if (!unlock("first-click")) {
              unlock("double");
            }
          }}
          type="button"
        >
          Press me
        </button>
        <button
          className="rounded-full border px-3 py-1.5 font-medium text-xs"
          onClick={reset}
          type="button"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
