"use client";

import { Stamp } from "lucide-react";
import dynamic from "next/dynamic";
import {
  HomeBookDialog,
  HomeBookFigure,
  HomeBookTile,
  useBookWindow,
} from "@/components/home-book-panel";
import { PASSPORT_FACTS, YEARS } from "@/lib/passport-data";
import { cn } from "@/lib/utils";
import { PASSPORT_FONTS } from "./fonts";
import { Cover } from "./passport-cover";
import "./passport.css";

/* The passport's tile on the home page: how far it went, and the shut book
   lying on the tile. The book itself, every page and stamp of it, is only
   fetched when someone opens it. */

const PassportBook = dynamic(
  () => import("./passport-book").then((m) => m.PassportBook),
  { ssr: false }
);

const span =
  YEARS.from === YEARS.to ? `${YEARS.from}` : `${YEARS.from} to ${YEARS.to}`;

export function HomePassport() {
  const [open, setOpen] = useBookWindow("passport");
  return (
    <>
      <HomeBookTile
        caption={`passport, ${span}`}
        cover={
          // The cover's own colours and foil hang off the passport's class
          <span className={cn("pp-book", PASSPORT_FONTS)}>
            <span className="pp-cover-face">
              <Cover />
            </span>
          </span>
        }
        icon={<Stamp className="h-4 w-4" />}
        id="passport"
        onOpen={() => setOpen(true)}
        openLabel="Open the passport"
        snow="cap"
        tilt="right"
      >
        <div className="flex gap-8">
          <HomeBookFigure label="places" value={PASSPORT_FACTS.places} />
          <HomeBookFigure label="countries" value={PASSPORT_FACTS.countries} />
        </div>
      </HomeBookTile>
      <HomeBookDialog
        description={`The places I went, ${span}, one stamp each. Press a page to turn it.`}
        onOpenChange={setOpen}
        open={open}
        title="passport"
      >
        {open && <PassportBook heading={null} id="passport-book" inWindow />}
      </HomeBookDialog>
    </>
  );
}
