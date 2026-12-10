import {
  HomeBookFigure,
  HomeBookPanel,
  HomeBookTitle,
} from "@/components/home-book-panel";
import { PASSPORT_FACTS, YEARS } from "@/lib/passport-data";
import { PassportBook } from "./passport-book";

/* The passport's tile on the home page: its heading, how far it went, and
   the book itself. */

const when =
  YEARS.from === YEARS.to
    ? `in ${YEARS.from}`
    : `from ${YEARS.from} to ${YEARS.to}`;

export function HomePassport() {
  return (
    <HomeBookPanel
      about={
        <>
          <HomeBookTitle id="passport" title="passport">
            <p>The places I went {when}, one stamp each.</p>
            <p>Tap the cover to open it.</p>
          </HomeBookTitle>
          <div className="flex gap-8">
            <HomeBookFigure label="places" value={PASSPORT_FACTS.places} />
            <HomeBookFigure
              label="countries"
              value={PASSPORT_FACTS.countries}
            />
          </div>
        </>
      }
      book={<PassportBook heading={null} id="passport-book" />}
      id="passport"
      snow="cap"
    />
  );
}
