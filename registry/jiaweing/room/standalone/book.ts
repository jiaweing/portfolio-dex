import type { Core } from "../scene/core/context";
import type { Ease } from "../scene/core/loop";
import type { PageSpot } from "./book-pages";
import type { InkColor, InkStroke } from "./ink";

/* Stands in for the guestbook in hand. This room has no lectern and no
   book, so the book answers every call and does nothing, as the site's does
   when its lectern is missing. */

export interface Book {
  step: (dt: number, ease: Ease) => void;
  isOpen: () => boolean;
  down: (e: PointerEvent) => boolean;
  move: (e: PointerEvent) => boolean;
  up: (e: PointerEvent) => boolean;
  hover: (x: number, y: number) => boolean;
  leave: () => void;
  flip: (by: 1 | -1) => void;
  sign: (on: boolean) => void;
  pickForMe: () => void;
  spot: () => PageSpot | null;
  ink: (color: InkColor) => void;
  undo: () => void;
  name: (text: string) => void;
  strokes: () => InkStroke[];
  setClear: (bottom: number) => void;
}

export function createBook(_c: Core): Pick<Core, "book"> {
  const nothing = () => false;
  const skip = () => undefined;
  return {
    book: {
      step: skip,
      isOpen: nothing,
      down: nothing,
      move: nothing,
      up: nothing,
      hover: nothing,
      leave: skip,
      flip: skip,
      sign: skip,
      pickForMe: skip,
      spot: () => null,
      ink: skip,
      undo: skip,
      name: skip,
      strokes: () => [],
      setClear: skip,
    },
  };
}
