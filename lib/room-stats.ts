import { createHash } from "node:crypto";
import type { Pool } from "pg";
import { z } from "zod";
import { FIGURE_COUNT } from "@/components/wrapped-2026/room/figure-ids";
import { SECRET_IDS } from "@/components/wrapped-2026/room/secrets";
import {
  FIND_IDS,
  type RoomStats,
  STAT_IDS,
  type StatEvent,
} from "@/components/wrapped-2026/room/stat-ids";

// The room's global tally, kept in the guestbook's Postgres. Each browser
// sends a random id it made up; only a hash of it is stored, next to which
// find, figure or secret it reached. One row per browser and thing, so a
// browser counts once however often it sends the same thing, and nothing
// in here says who anybody is.

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS room_stat_marks (
    browser_hash text NOT NULL,
    kind text NOT NULL,
    item text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (browser_hash, kind, item)
  );
  CREATE INDEX IF NOT EXISTS room_stat_marks_kind_idx
    ON room_stat_marks (kind, item);
`;

/** New browsers one address may bring in an hour, and reports it may send */
const LIMITS = {
  newBrowsers: { max: 20, windowSeconds: 3600 },
  reports: { max: 240, windowSeconds: 3600 },
};

let ready: Promise<void> | null = null;

/** Makes the tally's table once per server, on the guestbook's pool */
export async function ensureStats(db: Pool) {
  ready ??= db
    .query(SCHEMA)
    .then(() => undefined)
    .catch((error) => {
      ready = null;
      throw error;
    });
  await ready;
}

const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");

export const reportInput = z.object({
  browser: z.uuid(),
  events: z
    .array(
      z.object({
        kind: z.enum(["visit", "find", "figure", "secret", "clear"]),
        id: z.string().max(24).optional().default(""),
      })
    )
    .max(40),
});

/** True while this address is within the allowance, counting this one in */
async function within(
  db: Pool,
  key: string,
  { max, windowSeconds }: { max: number; windowSeconds: number }
) {
  // Shares the guestbook's table of short lived counters, under its own keys
  const { rows } = await db.query<{ count: number }>(
    `INSERT INTO guestbook_rate_limits (key, count, expires_at)
     VALUES ($1, 1, now() + make_interval(secs => $2))
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN guestbook_rate_limits.expires_at <= now()
         THEN 1 ELSE guestbook_rate_limits.count + 1 END,
       expires_at = CASE WHEN guestbook_rate_limits.expires_at <= now()
         THEN EXCLUDED.expires_at ELSE guestbook_rate_limits.expires_at END
     RETURNING count`,
    [hash(key), windowSeconds]
  );
  return (rows[0]?.count ?? Number.POSITIVE_INFINITY) <= max;
}

/** Keeps only events about things the room really has, once each */
function cleanEvents(events: StatEvent[]) {
  const seen = new Set<string>();
  const kept: StatEvent[] = [];
  for (const e of events) {
    const id = e.kind === "visit" || e.kind === "clear" ? "" : e.id;
    if (
      (e.kind === "find" || e.kind === "figure" || e.kind === "secret") &&
      !STAT_IDS[e.kind].includes(id)
    ) {
      continue;
    }
    const key = `${e.kind}:${id}`;
    if (!seen.has(key)) {
      seen.add(key);
      kept.push({ kind: e.kind, id });
    }
  }
  return kept;
}

/** Records what one browser reached. Quietly records nothing past the
    allowances, so a flood of made up browsers cannot run the numbers up. */
export async function recordEvents(
  db: Pool,
  browser: string,
  events: StatEvent[],
  ip: string
) {
  if (!(await within(db, `room-report:${ip}`, LIMITS.reports))) {
    return false;
  }
  const who = hash(`room:${browser}`);
  const { rows: known } = await db.query(
    "SELECT 1 FROM room_stat_marks WHERE browser_hash = $1 AND kind = 'visit'",
    [who]
  );
  if (known.length === 0) {
    if (!(await within(db, `room-new:${ip}`, LIMITS.newBrowsers))) {
      return false;
    }
    await db.query(
      `INSERT INTO room_stat_marks (browser_hash, kind, item)
       VALUES ($1, 'visit', '') ON CONFLICT DO NOTHING`,
      [who]
    );
  }

  const kept = cleanEvents(events).filter(
    (e) => e.kind !== "visit" && e.kind !== "clear"
  );
  if (kept.length > 0) {
    await db.query(
      `INSERT INTO room_stat_marks (browser_hash, kind, item)
       SELECT $1, kind, item FROM unnest($2::text[], $3::text[]) AS t(kind, item)
       ON CONFLICT DO NOTHING`,
      [who, kept.map((e) => e.kind), kept.map((e) => e.id)]
    );
  }

  // Cleared only counts once the server itself has every find for them
  if (events.some((e) => e.kind === "clear")) {
    await db.query(
      `INSERT INTO room_stat_marks (browser_hash, kind, item)
       SELECT $1, 'clear', ''
       WHERE (SELECT count(*) FROM room_stat_marks
              WHERE browser_hash = $1 AND kind = 'find') >= $2
       ON CONFLICT DO NOTHING`,
      [who, FIND_IDS.length]
    );
  }
  return true;
}

interface CountRow {
  kind: string;
  item: string;
  count: number;
}

export async function readStats(db: Pool): Promise<RoomStats> {
  const [{ rows }, { rows: collectors }, { rows: signed }] = await Promise.all([
    db.query<CountRow>(
      `SELECT kind, item, count(*)::int AS count FROM room_stat_marks
       GROUP BY kind, item`
    ),
    db.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM (
         SELECT browser_hash FROM room_stat_marks WHERE kind = 'figure'
         GROUP BY browser_hash HAVING count(*) >= $1
       ) AS full_sets`,
      [FIGURE_COUNT]
    ),
    db.query<{ count: number }>(
      "SELECT count(*)::int AS count FROM guestbook_entries"
    ),
  ]);
  const total = (kind: string) =>
    rows.filter((r) => r.kind === kind).reduce((sum, r) => sum + r.count, 0);
  const secrets: Record<string, number> = {};
  for (const id of SECRET_IDS) {
    secrets[id] =
      rows.find((r) => r.kind === "secret" && r.item === id)?.count ?? 0;
  }
  return {
    visitors: total("visit"),
    finds: total("find"),
    figures: total("figure"),
    secrets,
    cleared: total("clear"),
    collectors: collectors[0]?.count ?? 0,
    signatures: signed[0]?.count ?? 0,
  };
}
