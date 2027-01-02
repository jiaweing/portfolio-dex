"use client";

import { Check, Lock, Sparkles, Trophy } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface Achievement {
  id: string;
  /** Shown once it is found */
  name: string;
  /** Shown while it is still locked */
  hint: string;
  /** Shown under the name once it is found. Defaults to the hint. */
  description?: string;
  /** Rows with the same group sit under one heading */
  group?: string;
}

interface AchievementTrackerProps {
  achievements: Achievement[];
  /** Ids of the ones found so far */
  found: string[];
  title?: string;
  /** Shown under the progress bar until all are found */
  note?: ReactNode;
  /** Shown in place of the note once all are found, such as a reward */
  reward?: ReactNode;
  /** The trigger icon. A trophy replaces it once all are found. */
  icon?: ReactNode;
  /** Text for a locked row's name */
  lockedLabel?: string;
  className?: string;
  align?: "start" | "center" | "end";
}

const STORAGE_EVENT = "achievement-tracker:change";

function readFound(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}

/**
 * Keeps found ids in localStorage, in step across components and tabs.
 * Returns the found ids, unlock(id) and reset().
 */
function useAchievements(storageKey = "achievements") {
  const [found, setFound] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setFound(readFound(storageKey));
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey) {
        sync();
      }
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener(STORAGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(STORAGE_EVENT, sync);
    };
  }, [storageKey]);

  const write = useCallback(
    (ids: string[]) => {
      window.localStorage.setItem(storageKey, JSON.stringify(ids));
      window.dispatchEvent(new Event(STORAGE_EVENT));
    },
    [storageKey]
  );

  /** Marks one as found. Returns true the first time only. */
  const unlock = useCallback(
    (id: string) => {
      const current = readFound(storageKey);
      if (current.includes(id)) {
        return false;
      }
      write([...current, id]);
      return true;
    },
    [storageKey, write]
  );

  const reset = useCallback(() => write([]), [write]);

  return { found, unlock, reset };
}

function AchievementRow({
  achievement,
  isFound,
  lockedLabel,
}: {
  achievement: Achievement;
  isFound: boolean;
  lockedLabel: string;
}) {
  return (
    <li
      className="flex items-start gap-2.5 rounded-xl px-3 py-2 text-sm"
      data-found={isFound}
      data-slot="achievement-row"
    >
      {isFound ? (
        <Check className="mt-0.5 size-4 shrink-0 text-foreground" />
      ) : (
        <Lock className="mt-0.5 size-4 shrink-0 text-muted-foreground/50" />
      )}
      <div className="min-w-0 flex-1">
        <p className={cn("font-medium", !isFound && "text-muted-foreground")}>
          {isFound ? achievement.name : lockedLabel}
        </p>
        <p className="text-muted-foreground text-xs leading-relaxed">
          {isFound
            ? (achievement.description ?? achievement.hint)
            : achievement.hint}
        </p>
      </div>
    </li>
  );
}

function groupAchievements(achievements: Achievement[]) {
  const groups = new Map<string, Achievement[]>();
  for (const achievement of achievements) {
    const key = achievement.group ?? "";
    groups.set(key, [...(groups.get(key) ?? []), achievement]);
  }
  return [...groups.entries()];
}

/**
 * A counter button that opens a list of hidden achievements: what is
 * found, hints for what is not, and a progress bar. Pair it with
 * useAchievements, or pass found ids from your own store.
 */
function AchievementTracker({
  achievements,
  found,
  title = "Achievements",
  note,
  reward,
  icon,
  lockedLabel = "Hidden",
  className,
  align = "end",
}: AchievementTrackerProps) {
  const total = achievements.length;
  const count = achievements.filter((a) => found.includes(a.id)).length;
  const complete = total > 0 && count >= total;
  const percent = total > 0 ? (count / total) * 100 : 0;

  return (
    <Popover>
      <PopoverTrigger
        aria-label={`${title}: ${count} of ${total} found`}
        className={cn(
          "relative inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 text-muted-foreground text-xs tabular-nums transition-colors hover:bg-accent hover:text-foreground",
          className
        )}
        data-slot="achievement-tracker-trigger"
      >
        {complete ? (
          <Trophy className="size-4" />
        ) : (
          (icon ?? (
            <Sparkles
              className={cn("size-4", count > 0 && "text-foreground")}
            />
          ))
        )}
        <span>
          {count}/{total}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align={align}
        className="w-80 gap-0 p-1.5"
        data-slot="achievement-tracker"
      >
        <div className="px-3 pt-2.5 pb-2">
          <div className="flex items-baseline justify-between text-sm">
            <p className="font-medium">{title}</p>
            <p className="text-muted-foreground text-xs tabular-nums">
              {count} of {total}
            </p>
          </div>
          <div
            aria-label={`${count} of ${total} found`}
            aria-valuemax={total}
            aria-valuemin={0}
            aria-valuenow={count}
            className="mt-2 h-1 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
          >
            <div
              className="h-full w-(--found) rounded-full bg-foreground transition-[width] duration-500"
              style={{ "--found": `${percent}%` } as CSSProperties}
            />
          </div>
          {complete && reward ? <div className="mt-3">{reward}</div> : null}
          {!complete && note ? (
            <p className="mt-2 text-muted-foreground text-xs">{note}</p>
          ) : null}
        </div>

        <div className="-mx-1.5 my-1 h-px bg-border/50" />

        <div className="max-h-[min(50vh,360px)] overflow-y-auto">
          {groupAchievements(achievements).map(([group, items]) => (
            <div key={group || "default"}>
              {group ? (
                <p className="px-3 pt-3 pb-1 text-muted-foreground text-xs">
                  {group}
                </p>
              ) : null}
              <ul>
                {items.map((achievement) => (
                  <AchievementRow
                    achievement={achievement}
                    isFound={found.includes(achievement.id)}
                    key={achievement.id}
                    lockedLabel={lockedLabel}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export {
  type Achievement,
  AchievementTracker,
  type AchievementTrackerProps,
  useAchievements,
};
