"use client";

import { PenLine } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { InkStroke } from "@/components/arc/signature-pad/ink";
import { inkBounds } from "@/components/arc/signature-pad/signature-export";
import { SignaturePad } from "@/components/arc/signature-pad/signature-pad";
import { strokePath } from "@/components/arc/signature-pad/stroke-outline";
import { SeasonalEmoji } from "@/components/SeasonalEmoji";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  type BookHandle,
  InteractiveBook,
} from "@/components/ui/interactive-book";
import { FONT_CLASSES } from "@/components/wrapped-2026/fonts";
import { layOut } from "@/components/wrapped-2026/room/book-pages";
import type { GuestbookEntry } from "@/lib/guestbook";
import { clamp } from "@/lib/math";
import { cn } from "@/lib/utils";
import {
  C,
  Cover,
  hand,
  linePages,
  nf,
  Paper,
  TitlePage,
} from "./guestbook-pages";
import { type Owned, readOwned, writeOwned } from "./owned";

/* The guestbook on /guestbook: the same book as the one on the lectern in
   the room, and laid out the same way. A title page, then three lines to a
   page, signed in order, so the next free line is always at the back. */

export function GuestbookBook() {
  const book = useRef<BookHandle>(null);
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [owned, setOwned] = useState<Owned>({});
  const [status, setStatus] = useState<"loading" | "ready" | "offline">(
    "loading"
  );
  const [open, setOpen] = useState(false);
  const [strokes, setStrokes] = useState<InkStroke[]>([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setOwned(readOwned());
    fetch("/api/guestbook")
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(String(res.status));
        }
        const data = (await res.json()) as { entries: GuestbookEntry[] };
        setEntries(data.entries);
        setStatus("ready");
      })
      .catch(() => setStatus("offline"));
  }, []);

  const onDelete = useCallback(
    (id: string) => {
      const token = owned[id];
      if (!token) {
        return;
      }
      setEntries((list) => list.filter((e) => e.id !== id));
      fetch(`/api/guestbook/${id}`, {
        method: "DELETE",
        headers: { "x-guestbook-token": token },
      }).then((res) => {
        if (!res.ok) {
          return;
        }
        const next = { ...owned };
        delete next[id];
        setOwned(next);
        writeOwned(next);
      });
    },
    [owned]
  );

  const submit = async () => {
    if (!strokes.length) {
      return;
    }
    setSaving(true);
    setError(null);
    // Stored signatures are cropped to the ink with a tighter margin than exports
    const box = inkBounds(strokes, 12);
    const jitter = () => (Math.random() - 0.5) * 0.12;
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          // Taps too small to outline come back empty, so leave them out
          paths: strokes
            .map((s) => ({ d: strokePath(s), color: s.color }))
            .filter((p) => p.d.length > 0),
          viewBox: [box.x, box.y, box.width, box.height],
          // The wall position the room's book sends too; the books ignore it
          x: clamp(0.5 + jitter(), 0.05, 0.95),
          y: clamp(0.15 + Math.random() * 0.7, 0.05, 0.95),
        }),
      });
      const data = (await res.json()) as {
        entry?: GuestbookEntry;
        token?: string;
        error?: string;
      };
      if (!(res.ok && data.entry && data.token)) {
        throw new Error(data.error ?? "Could not save your signature");
      }
      const next = { ...owned, [data.entry.id]: data.token };
      setOwned(next);
      writeOwned(next);
      setEntries((list) => [...list, data.entry as GuestbookEntry]);
      setOpen(false);
      setStrokes([]);
      setName("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not save your signature"
      );
    } finally {
      setSaving(false);
    }
  };

  // One signature per person, so signing is only offered until you have one in
  const signed = entries.some((e) => owned[e.id]);
  const total = entries.length;
  const layout = layOut(total, signed);
  const canSign = status === "ready" && !signed;

  /** Turn to the free line and hand over the pen */
  const sign = () => {
    book.current?.showPage(layout.home);
    setOpen(true);
  };

  const pages = [
    <TitlePage
      key="title"
      status={status}
      total={status === "ready" ? total : null}
    />,
    ...linePages({
      entries,
      owned,
      free: layout.free,
      count: layout.pages,
      canSign,
      onSign: sign,
      onDelete,
    }),
  ];

  return (
    <div className={cn("space-y-10", ...FONT_CLASSES)}>
      <div className="space-y-3 text-center">
        <h1 className="flex items-center justify-center gap-1.5 font-semibold">
          guestbook
          <SeasonalEmoji size={16} />
        </h1>
        <p className="text-muted-foreground text-sm">
          {signed
            ? "You've signed. Remove yours from your line to sign again."
            : "Leave your mark on the next free line."}
        </p>
        {canSign && (
          <Button onClick={sign} size="sm">
            <PenLine />
            Sign the guestbook
          </Button>
        )}
      </div>

      {/* Wider than the text column, so two pages open side by side read well */}
      <div
        style={{
          width: "min(calc(100vw - 2rem), 60rem)",
          marginLeft: "calc(50% - min(50vw - 1rem, 30rem))",
        }}
      >
        <InteractiveBook
          cover={<Cover total={status === "ready" ? total : null} />}
          end={
            <Paper className="items-center justify-center">
              <p
                className={cn(hand, "-rotate-2 text-[9cqw]")}
                style={{ color: C.faint }}
              >
                Thanks for coming by
              </p>
            </Paper>
          }
          label="Jia Wei's guestbook"
          maxPageWidth={420}
          openLabel="Open the guestbook"
          pages={pages}
          ref={book}
        />
      </div>

      <Dialog onOpenChange={setOpen} open={open}>
        <DialogContent className="sm:max-w-xl">
          <DialogTitle>Sign the guestbook</DialogTitle>
          <DialogDescription>
            Your signature goes on the next free line, No.{" "}
            {nf.format(total + 1)}, for everyone to see.
          </DialogDescription>
          <SignaturePad onChange={setStrokes} />
          <Input
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            value={name}
          />
          {error && <p className="text-destructive text-sm">{error}</p>}
          <Button disabled={!strokes.length || saving} onClick={submit}>
            {saving ? "Signing..." : "Sign the book"}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
