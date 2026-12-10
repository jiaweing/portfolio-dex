"use client";

import { BookHeart, PenLine } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { InkStroke } from "@/components/arc/signature-pad/ink";
import { inkBounds } from "@/components/arc/signature-pad/signature-export";
import { SignaturePad } from "@/components/arc/signature-pad/signature-pad";
import { strokePath } from "@/components/arc/signature-pad/stroke-outline";
import {
  HomeBookDialog,
  HomeBookFigure,
  HomeBookTile,
  useBookWindow,
  useWhenShown,
} from "@/components/home-book-panel";
import { SeasonalEmoji } from "@/components/SeasonalEmoji";
import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaTitle,
} from "@/components/ui/credenza";
import { Input } from "@/components/ui/input";
import {
  type BookHandle,
  InteractiveBook,
} from "@/components/ui/interactive-book";
import { FONT_CLASSES } from "@/components/wrapped-2026/fonts";
import type { GuestbookEntry } from "@/lib/guestbook";
import {
  contentPages,
  lastSigned,
  openSpot,
  placeAll,
} from "@/lib/guestbook-layout";
import { cn } from "@/lib/utils";
import { C, Cover, hand, Paper, TitlePage } from "./guestbook-pages";
import { type PageSpot, signedPages } from "./guestbook-signatures";
import { type Owned, readOwned, writeOwned } from "./owned";

/* The guestbook on the home page: the same book as the one on the lectern in
   the room. A title page, then plain pages: a visitor picks any spot on
   any page and signs there, the way stamps land in the passport, and can
   pick their own signature up and put it down again. On the page it is a
   tile with the shut book on it; the book opens in a window of its own. */

/** From this many signatures on, the tile shows the count as a big number */
const CROWD = 10;

/** The tallest a page may be, so the open book, its buttons and the
    window's heading all fit the screen without scrolling */
function usePageHeight() {
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    const measure = () =>
      setHeight(Math.max(300, Math.round(window.innerHeight - 250)));
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);
  return height;
}

/** The line under the heading, for where the visitor is in signing */
function hint({ signed, placing }: { signed: boolean; placing: boolean }) {
  if (signed) {
    // Short enough for one line on a phone, so the book never jumps
    return "You've signed. Drag yours to move it.";
  }
  return placing
    ? "Tap any spot on any page to sign there."
    : "Leave your mark anywhere, on any page.";
}

/** The guestbook's tile on the home page, with the shut book lying on it */
function GuestbookTile({
  id,
  count,
  signed,
  onOpen,
  onSign,
}: {
  id: string;
  /** How many have signed, once it is known */
  count: number | null;
  signed: boolean;
  onOpen: () => void;
  /** Left out once the visitor has signed, or while signing cannot work */
  onSign?: () => void;
}) {
  const crowd = count !== null && count >= CROWD;
  return (
    <HomeBookTile
      actions={
        onSign ? (
          <Button onClick={onSign} size="sm">
            <PenLine />
            Sign it
          </Button>
        ) : null
      }
      caption={
        <>
          guestbook
          <SeasonalEmoji size={14} />
        </>
      }
      className={cn(...FONT_CLASSES)}
      cover={<Cover total={count} />}
      icon={<BookHeart className="h-4 w-4" />}
      id={id}
      onOpen={onOpen}
      openLabel="Open the guestbook"
      snow="icicles"
      tilt="left"
    >
      {/* The cover carries the count too. Out here it is a big number, so
          it waits until there is a crowd to count. */}
      {crowd && <HomeBookFigure label="signatures" value={count} />}
      <p
        className={cn(
          "glance-quiet text-muted-foreground text-sm",
          crowd && "mt-3"
        )}
      >
        {signed
          ? "You've signed. Open it to see yours."
          : "Leave your mark anywhere, on any page."}
      </p>
    </HomeBookTile>
  );
}

export function GuestbookBook({
  id = "guestbook",
}: {
  /** The anchor the section answers to on the home page */
  id?: string;
} = {}) {
  const book = useRef<BookHandle>(null);
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [owned, setOwned] = useState<Owned>({});
  const [status, setStatus] = useState<"loading" | "ready" | "offline">(
    "loading"
  );
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useBookWindow(id);
  const pageHeight = usePageHeight();
  // Asked for from the tile: the window opens and the pen is handed over
  const [signNext, setSignNext] = useState(false);
  // The visitor has the pen and is choosing where to sign
  const [placing, setPlacing] = useState(false);
  const [mark, setMark] = useState<PageSpot | null>(null);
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

  const onMove = useCallback(
    (id: string, spot: PageSpot) => {
      const token = owned[id];
      const before = entries.find((e) => e.id === id);
      if (!(token && before)) {
        return;
      }
      const put = (to: GuestbookEntry) =>
        setEntries((list) => list.map((e) => (e.id === id ? to : e)));
      // It stays on the page it was on; only the spot changes
      put({ ...before, x: spot.x, y: spot.y, page: before.page ?? spot.page });
      fetch(`/api/guestbook/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, ...spot }),
      })
        .then((res) => {
          if (!res.ok) {
            put(before);
          }
        })
        .catch(() => put(before));
    },
    [owned, entries]
  );

  const placed = useMemo(() => placeAll(entries), [entries]);

  const submit = async () => {
    if (!strokes.length) {
      return;
    }
    setSaving(true);
    setError(null);
    // Stored signatures are cropped to the ink with a tighter margin than exports
    const box = inkBounds(strokes, 12);
    const spot = mark ?? openSpot(placed);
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
          // The spot they picked, and the page it is on
          ...spot,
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
      setPlacing(false);
      setMark(null);
      setStrokes([]);
      setName("");
      book.current?.showPage(data.entry.page ?? spot.page);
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
  const canSign = status === "ready" && !signed;

  /** Hand over the pen, with the book open where people last signed */
  const sign = () => {
    book.current?.showPage(Math.max(1, lastSigned(placed)));
    setPlacing(true);
  };

  /** A spot is picked: bring up the pad to write on */
  const pick = (spot: PageSpot) => {
    setMark(spot);
    setOpen(true);
  };

  /** For anyone who would rather not choose, and for keyboards */
  const pickForMe = () => {
    const spot = openSpot(placed);
    book.current?.showPage(spot.page);
    pick(spot);
  };

  const stop = () => {
    setPlacing(false);
    setMark(null);
  };

  // Once the window is in, the book swings open: at the pages people last
  // signed for someone come to sign, at the title page for a look
  useWhenShown(shown, () => {
    if (signNext && canSign) {
      sign();
    } else {
      book.current?.showPage(0);
    }
    setSignNext(false);
  });

  const onShown = (next: boolean) => {
    setShown(next);
    if (!next) {
      stop();
      setSignNext(false);
    }
  };

  const signFromTile = () => {
    setSignNext(true);
    setShown(true);
  };

  const signButtons = canSign && (
    <>
      {!placing && (
        <Button onClick={sign} size="sm">
          <PenLine />
          Sign the guestbook
        </Button>
      )}
      {placing && (
        <>
          <Button onClick={pickForMe} size="sm" variant="secondary">
            Pick a spot for me
          </Button>
          <Button onClick={stop} size="sm" variant="ghost">
            Cancel
          </Button>
        </>
      )}
    </>
  );

  const pages = [
    <TitlePage
      key="title"
      status={status}
      total={status === "ready" ? total : null}
    />,
    ...signedPages({
      placed,
      count: contentPages(placed),
      owned,
      placing: placing && canSign,
      mark,
      onPlace: pick,
      onDelete,
      onMove,
    }),
  ];

  const count = status === "ready" ? total : null;

  return (
    <>
      <GuestbookTile
        count={count}
        id={id}
        onOpen={() => setShown(true)}
        onSign={canSign ? signFromTile : undefined}
        signed={signed}
      />

      <HomeBookDialog
        actions={signButtons || null}
        className={cn(...FONT_CLASSES)}
        description={hint({ signed, placing: placing && canSign })}
        onOpenChange={onShown}
        open={shown}
        title={
          <>
            guestbook
            <SeasonalEmoji size={16} />
          </>
        }
      >
        {/* Turning pages and moving signatures are drags, so the book's
            text never gets selected, dragged or long-pressed into a menu */}
        <div className="select-none pt-3 pb-2 [-webkit-touch-callout:none] [&_*]:[-webkit-user-drag:none]">
          <InteractiveBook
            cover={<Cover total={count} />}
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
            maxPageHeight={pageHeight}
            maxPageWidth={420}
            openLabel="Open the guestbook"
            pages={pages}
            ref={book}
            shuts={false}
          />
        </div>
      </HomeBookDialog>

      <Credenza
        onOpenChange={(next) => {
          setOpen(next);
          // Shut without signing: the pen is still theirs to pick another spot
          if (!next) {
            setMark(null);
          }
        }}
        open={open}
      >
        <CredenzaContent className="sm:max-w-xl">
          {/* The phone drawer has no grid of its own; on desktop this box steps aside */}
          <div className="grid gap-4 pt-2 md:contents">
            <CredenzaTitle>Sign the guestbook</CredenzaTitle>
            <CredenzaDescription>
              Your signature goes on the spot you picked
              {mark ? `, on page ${mark.page + 1}` : ""}, for everyone to see.
              You can drag it somewhere else after.
            </CredenzaDescription>
            {/* Drawing must not drag the phone drawer shut */}
            <div data-vaul-no-drag>
              <SignaturePad onChange={setStrokes} />
            </div>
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
          </div>
        </CredenzaContent>
      </Credenza>
    </>
  );
}
