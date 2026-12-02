import { randomUUID } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import {
  allowSigning,
  createEntry,
  getDb,
  listEntries,
  listRecent,
  listSlice,
  signatureInput,
} from "@/lib/guestbook";

export const dynamic = "force-dynamic";

const SIGNER_COOKIE = "guestbook_signer";
/** How many signatures the book in the room asks for at a time, and at most */
const PAGE_RUN = 6;
const PAGE_RUN_MAX = 24;

const notConfigured = () =>
  NextResponse.json(
    { error: "Guestbook storage is not set up" },
    { status: 503 }
  );

export async function GET(request: NextRequest) {
  const db = await getDb();
  if (!db) {
    return notConfigured();
  }
  // ?recent=8: only the newest few, newest first, for the book in the room
  const recent = Number(request.nextUrl.searchParams.get("recent"));
  if (Number.isInteger(recent) && recent > 0) {
    return NextResponse.json({
      entries: await listRecent(db, Math.min(recent, 12)),
    });
  }
  // ?from=12&count=6: one run of pages for the book in the room, in the
  // order they were signed. ?from=-6 is the last six.
  const params = request.nextUrl.searchParams;
  if (params.has("from")) {
    const from = Number(params.get("from"));
    const count = Number(params.get("count") ?? PAGE_RUN);
    if (
      !(
        Number.isInteger(from) &&
        Math.abs(from) <= 1_000_000 &&
        Number.isInteger(count) &&
        count > 0
      )
    ) {
      return NextResponse.json({ error: "Bad page" }, { status: 400 });
    }
    return NextResponse.json(
      await listSlice(db, from, Math.min(count, PAGE_RUN_MAX))
    );
  }
  return NextResponse.json({ entries: await listEntries(db) });
}

export async function POST(request: NextRequest) {
  const db = await getDb();
  if (!db) {
    return notConfigured();
  }

  const parsed = signatureInput.safeParse(
    await request.json().catch(() => null)
  );
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const message =
      issue?.message === "Signature is too detailed"
        ? "That signature is too detailed, try a simpler one"
        : "Couldn't read that signature, please try again";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!(await allowSigning(db, ip))) {
    return NextResponse.json(
      { error: "Too many signatures, try again later" },
      { status: 429 }
    );
  }

  const signerId = request.cookies.get(SIGNER_COOKIE)?.value ?? randomUUID();
  const result = await createEntry(db, parsed.data, signerId);
  if (result.error === "already_signed") {
    return NextResponse.json(
      { error: "You've already signed. Remove yours to sign again." },
      { status: 409 }
    );
  }
  if (result.error) {
    return NextResponse.json(
      { error: "The guestbook is full" },
      { status: 409 }
    );
  }
  const response = NextResponse.json(result, { status: 201 });
  response.cookies.set(SIGNER_COOKIE, signerId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return response;
}
