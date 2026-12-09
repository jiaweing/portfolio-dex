import type { InkColor, InkStroke } from "@/components/arc/signature-pad/ink";
import {
  contentPages,
  lastSigned,
  type Placed,
  type Spot,
} from "@/lib/guestbook-layout";

/* How the guestbook in the room is laid out, shared by the scene that
   draws its pages and the interface that turns them. Page 0 is the title
   page, on the left of the first spread. The pages after it are the pages
   of the guestbook on /guestbook, counted the same way from 1: nothing is
   ruled, and every signature sits at the spot its owner put it, worked out
   by the same code the guestbook page uses (lib/guestbook-layout.ts), so
   the two books always agree. */

/** A spot on a page, as fractions of the page, and the page it is on */
export type PageSpot = Spot & { page: number };

export interface BookLayout {
  /** Every signature, where it sits */
  placed: Placed[];
  /** Every page, the title page too: always even, so each spread is whole */
  pages: number;
  spreads: number;
  /** The page the book lies open at: the last one signed on */
  home: number;
}

export function layOut(placed: Placed[]): BookLayout {
  // One clean page past the last one signed on, as on the guestbook page
  const pages = 1 + contentPages(placed);
  return {
    placed,
    pages,
    spreads: pages / 2,
    home: Math.max(1, lastSigned(placed)),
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
  /** The visitor has the pen and is choosing where to sign */
  placing: boolean;
  /** The visitor picked a spot and is signing there */
  signing: boolean;
  /** Strokes put down so far */
  strokes: number;
  /** The signatures are in, so there is somewhere to sign */
  ready: boolean;
  /** This browser's signature is in the book */
  mine: boolean;
  /** And it is one this browser holds the key to, so it can be moved */
  movable: boolean;
}

/** What the pen is doing, read by the page as it is drawn */
export interface Pen {
  /** "place" while a spot is being chosen, "sign" once one is */
  mode: "off" | "place" | "sign";
  /** The spot picked to sign on */
  spot: PageSpot | null;
  /** Where the spot would go, under a mouse that is choosing one */
  hover: PageSpot | null;
  color: InkColor;
  strokes: InkStroke[];
  /** The stroke still under the pointer */
  live: InkStroke | null;
  name: string;
}
