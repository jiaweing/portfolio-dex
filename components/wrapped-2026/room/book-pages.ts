import type { InkColor, InkStroke } from "@/components/arc/signature-pad/ink";

/* How the guestbook in the room is laid out, shared by the scene that
   draws its pages and the interface that turns them. Page 0 is the title
   page, on the left of the first spread. Every page after it has three
   lines, signed in order, so the newest signature and the next free line
   are always at the back: the book lies open there, and turning back
   through it goes back in time. */

/** Signatures to a page */
export const LINES = 3;

export interface BookLayout {
  /** Signatures in the book */
  total: number;
  /** The place of the line waiting to be signed, or -1 when there is none */
  free: number;
  /** Every page, the title page too: always even, so each spread is whole */
  pages: number;
  spreads: number;
  /** The page the book lies open at */
  home: number;
}

/** The page a signature's line is on */
export const pageOf = (place: number) => 1 + Math.floor(place / LINES);

export function layOut(total: number, signed: boolean): BookLayout {
  const free = signed ? -1 : total;
  const lines = total + (signed ? 0 : 1);
  const written = 1 + Math.max(1, Math.ceil(lines / LINES));
  const pages = written + (written % 2);
  return {
    total,
    free,
    pages,
    spreads: pages / 2,
    home: pageOf(Math.max(0, lines - 1)),
  };
}

/** What the scene tells the interface about the book, as it changes */
export interface BookNow {
  /** The first page in view, counted from 1, and how many are in view */
  page: number;
  span: 1 | 2;
  pages: number;
  canPrev: boolean;
  canNext: boolean;
  /** The visitor has the pen */
  signing: boolean;
  /** Strokes put down so far */
  strokes: number;
  /** There is a line left to sign on */
  free: boolean;
  /** This browser's signature is in the book */
  mine: boolean;
}

/** What the pen is doing on the free line, read by the page as it is drawn */
export interface Pen {
  on: boolean;
  color: InkColor;
  strokes: InkStroke[];
  /** The stroke still under the pointer */
  live: InkStroke | null;
  name: string;
}
