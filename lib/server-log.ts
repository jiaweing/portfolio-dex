import { BUILD_ID } from "./build-id";

/**
 * One JSON line per event on the server's output, which Coolify keeps as
 * the container's log. Every line names the build and, when Coolify set it
 * for the running container, the commit, so a version a visitor copied
 * leads to the code that ran.
 */

type Level = "info" | "warn" | "error";

/** The commit the running container was deployed from, when known. */
export function deployedCommit(): string | undefined {
  const commit = process.env.SOURCE_COMMIT;
  return commit && commit.length > 0 ? commit.slice(0, 40) : undefined;
}

export function logLine(
  level: Level,
  event: string,
  fields: Record<string, unknown>
): void {
  const line = JSON.stringify({
    time: new Date().toISOString(),
    level,
    event,
    build: BUILD_ID,
    commit: deployedCommit(),
    ...fields,
  });
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

/** A fixed window count per key, kept in memory (one container). */
export function windowLimiter(limit: number, windowMs: number) {
  const seen = new Map<string, { count: number; resetAt: number }>();
  return (key: string, now = Date.now()): boolean => {
    if (seen.size > 5000) {
      for (const [k, v] of seen) {
        if (v.resetAt <= now) {
          seen.delete(k);
        }
      }
    }
    const entry = seen.get(key);
    if (!entry || entry.resetAt <= now) {
      seen.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    entry.count += 1;
    return entry.count <= limit;
  };
}
