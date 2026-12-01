import { type NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/guestbook";
import {
  ensureStats,
  readStats,
  recordEvents,
  reportInput,
} from "@/lib/room-stats";

export const dynamic = "force-dynamic";

// The room's global tally: GET reads the totals, POST records what one
// browser reached in the room and answers with the totals after it

const notSetUp = () =>
  NextResponse.json({ error: "Stats storage is not set up" }, { status: 503 });

async function statsDb() {
  const db = await getDb();
  if (db) {
    await ensureStats(db);
  }
  return db;
}

export async function GET() {
  const db = await statsDb();
  if (!db) {
    return notSetUp();
  }
  return NextResponse.json(
    { stats: await readStats(db) },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  const db = await statsDb();
  if (!db) {
    return notSetUp();
  }
  const parsed = reportInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid report" }, { status: 400 });
  }
  // Cloudflare sets the first and overwrites any the visitor sent, so it
  // cannot be made up to dodge the allowances
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const recorded = await recordEvents(
    db,
    parsed.data.browser,
    parsed.data.events,
    ip
  );
  return NextResponse.json({ stats: await readStats(db), recorded });
}
