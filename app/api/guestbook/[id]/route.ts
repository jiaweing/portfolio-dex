import { type NextRequest, NextResponse } from "next/server";
import { deleteEntry, getDb, moveEntry, moveInput } from "@/lib/guestbook";
import type { RouteProps } from "@/lib/route-props";

export const dynamic = "force-dynamic";

const STATUS = { not_found: 404, forbidden: 403 } as const;

const notSetUp = () =>
  NextResponse.json({ error: "Not set up" }, { status: 503 });

// The result as JSON, or its error with the matching status
function resultResponse(result: { error?: keyof typeof STATUS }) {
  if (result.error) {
    return NextResponse.json(
      { error: result.error },
      { status: STATUS[result.error] }
    );
  }
  return NextResponse.json(result);
}

export async function PATCH(
  request: NextRequest,
  { params }: RouteProps<"id">
) {
  const db = await getDb();
  if (!db) {
    return notSetUp();
  }
  const { id } = await params;
  const parsed = moveInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid move" }, { status: 400 });
  }
  return resultResponse(await moveEntry(db, id, parsed.data));
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteProps<"id">
) {
  const db = await getDb();
  if (!db) {
    return notSetUp();
  }
  const { id } = await params;
  const token = request.headers.get("x-guestbook-token") ?? "";
  return resultResponse(await deleteEntry(db, id, token));
}
