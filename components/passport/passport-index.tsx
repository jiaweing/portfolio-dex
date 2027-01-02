import { COUNTRY_INDEX } from "@/lib/passport-data";
import { Landmark } from "./landmarks";
import { PageHead, Watermark } from "./passport-pages";

/* The index after the stamps: an engraved plate of every country in the
   book, with a mark for each place stamped there and the pages they are on.
   The art is the stamps' own, printed here in the book's security inks. */

const WHOLE = { x: 0, y: 0, w: 100 };

export function IndexPage({ number }: { number: number }) {
  return (
    <section aria-label="Index of countries" className="pp-page pp-index">
      <Watermark />
      <PageHead number={number} title="Index" />
      <ul className="pp-index-list">
        {COUNTRY_INDEX.map(({ country, face, places, pages }) => (
          <li className="pp-index-item" key={country}>
            <svg
              aria-hidden="true"
              className="pp-index-art"
              viewBox="0 -2 100 66"
            >
              <Landmark city={face} spot={WHOLE} />
            </svg>
            <span className="pp-index-name">{country}</span>
            {/* One mark for each place, drawn as a dotted line of that
                many dots */}
            <svg
              aria-hidden="true"
              className="pp-index-marks"
              viewBox="0 0 60 4"
            >
              <path
                d={Array.from(
                  { length: places },
                  (_, i) => `M${30 + (i - (places - 1) / 2) * 5} 2h0`
                ).join("")}
              />
            </svg>
            <span className="sr-only">
              {places === 1 ? "1 place" : `${places} places`}
            </span>
            <span className="pp-index-pages">
              {pages.length === 1 ? "Page" : "Pages"} {pages.join(", ")}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
