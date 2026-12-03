import {
  OBSERVATIONS,
  PASSPORT_FACTS,
  STAMP_PAGES,
  type Stamp,
} from "@/lib/passport-data";
import { RosetteSymbol } from "./crest";
import { PassportMap } from "./passport-map";
import {
  BackPage,
  Cover,
  DataPage,
  EmptyPage,
  NoticePage,
  ObservationsPage,
  StampPage,
} from "./passport-pages";
import { type Chapter, PassportScene } from "./passport-scene";
import { InkFilters, PassportStamp } from "./stamp";
import "./passport-scene.css";
import "./passport-header.css";
import "./passport.css";
import "./passport-data.css";
import "./passport-stamps.css";

/* The passport on /passport: a real book lying on a map of where it has
   been. The cover swings open on the notice and the data page, every press
   turns a spread of stamps, and the chapters under it jump to a part of the
   trip. On a phone it shows one page at a time. */

/** The parts of the book, by the pages they cover (counted from 0) */
const CHAPTERS: Chapter[] = [
  { label: "Bearer", pages: [0, 1] },
  { label: "Scotland", pages: [2, 3] },
  { label: "Paris to Venice", pages: [4, 5] },
  { label: "Tuscany to home", pages: [6, 7] },
  { label: "First times", pages: [8, 9] },
];

/** The boarding pass tucked under the corner of the scene */
function Ticket() {
  const f = PASSPORT_FACTS;
  return (
    <aside aria-label="The trip in numbers" className="pp-ticket">
      <div className="pp-ticket-main">
        <p className="pp-ticket-head">
          <span>Boarding pass</span>
          <span>2025</span>
        </p>
        <div className="pp-ticket-route">
          <p>
            <span className="pp-ticket-label">From</span>
            <strong>SIN</strong>
            <span className="pp-ticket-note">{f.home}</span>
          </p>
          <svg
            aria-hidden="true"
            className="pp-ticket-line"
            viewBox="0 0 60 16"
          >
            <path d="M2 8H40" strokeDasharray="0 5" strokeLinecap="round" />
            <path d="M58 8L48 4.4L50 8L48 11.6Z" />
          </svg>
          <p>
            <span className="pp-ticket-label">To</span>
            <strong>{f.places}</strong>
            <span className="pp-ticket-note">places</span>
          </p>
        </div>
      </div>
      <dl className="pp-ticket-stub">
        <div>
          <dt className="pp-ticket-label">Countries</dt>
          <dd>{f.countries}</dd>
        </div>
        <div>
          <dt className="pp-ticket-label">Longest flight</dt>
          <dd>{f.longestFlight}</dd>
        </div>
      </dl>
    </aside>
  );
}

/** What the page is, pressed over the end of its title like an entry stamp */
const TITLE_STAMP: Stamp = {
  city: "2025",
  country: "Travel record",
  date: "ADMITTED",
  shape: "circle",
  ink: "magenta",
  tilt: -13,
  x: 0,
  y: 0,
  w: 0,
};

function Header() {
  const f = PASSPORT_FACTS;
  return (
    <header className="pp-top">
      <div className="pp-top-text">
        <p className="sr-only">Travel record, 2025</p>
        <div className="pp-title-row">
          <h1 className="pp-title">Passport</h1>
          <span aria-hidden="true" className="pp-title-stamp pp-ink-magenta">
            <PassportStamp index={1} stamp={TITLE_STAMP} />
          </span>
        </div>
        <p className="pp-lede">
          <b>{f.places} places</b> across <b>{f.countries} countries</b>,
          stamped where they landed.
        </p>
      </div>
      <Ticket />
    </header>
  );
}

export function PassportBook() {
  return (
    <>
      <InkFilters>
        <RosetteSymbol />
      </InkFilters>
      <PassportScene
        backdrop={<PassportMap />}
        chapters={CHAPTERS}
        cover={<Cover />}
        end={<BackPage />}
        header={<Header />}
        pages={[
          <NoticePage key="notice" />,
          <DataPage key="data" />,
          ...STAMP_PAGES.map((stamps, page) => (
            <StampPage key={stamps[0]?.city} number={page + 3} page={page} />
          )),
          <ObservationsPage
            key="notes"
            notes={OBSERVATIONS}
            number={STAMP_PAGES.length + 3}
          />,
          <EmptyPage key="empty" number={STAMP_PAGES.length + 4} />,
        ]}
      />
    </>
  );
}
