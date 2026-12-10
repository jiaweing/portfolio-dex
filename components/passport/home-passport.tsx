"use client";

import dynamic from "next/dynamic";
import {
  HomeBookDialog,
  HomeBookLink,
  HomeBookRow,
  HomeBookSpot,
  useBookWindow,
} from "@/components/home-book-panel";
import { PASSPORT_FACTS, YEARS } from "@/lib/passport-data";
import { cn } from "@/lib/utils";
import { PASSPORT_FONTS } from "./fonts";
import { Cover } from "./passport-cover";
import "./passport.css";

/* The passport on the home page: the shut book lying on the page, and how
   far it went beside it. The book itself, every page and stamp of it, is
   only fetched when someone opens it. */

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
      <HomeBookSpot
        cover={
          // The cover's own colours and foil hang off the passport's class
          <span className={cn("pp-book", PASSPORT_FONTS)}>
            <span className="pp-cover-face">
              <Cover />
            </span>
          </span>
        }
        id="passport"
        onOpen={() => setOpen(true)}
        openLabel="Open the passport"
        title="passport"
      >
        <HomeBookRow name="places" value={PASSPORT_FACTS.places} />
        <HomeBookRow name="countries" value={PASSPORT_FACTS.countries} />
        <HomeBookLink onClick={() => setOpen(true)}>Flip through</HomeBookLink>
      </HomeBookSpot>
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
