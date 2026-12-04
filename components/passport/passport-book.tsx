import {
  OBSERVATIONS,
  PASSPORT_FACTS,
  STAMP_PAGES,
  type Stamp,
  YEARS,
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
import { PassportScene } from "./passport-scene";
import { InkFilters, PassportStamp } from "./stamp";
import "./passport-scene.css";
import "./passport-header.css";
import "./passport.css";
import "./passport-bearer.css";
import "./passport-stamps.css";

/* The passport on the home page: a real book lying on a map of where it
   has been. The cover swings open on the notice and the data page, and
   every press turns a spread of stamps. On a phone it shows one page at a
   time. */

/** The boarding pass tucked under the corner of the scene */
function Ticket() {
  const f = PASSPORT_FACTS;
  return (
    <aside aria-label="The trip in numbers" className="pp-ticket">
      <div className="pp-ticket-main">
        <p className="pp-ticket-head">
          <span>Boarding pass</span>
          <span>
            {YEARS.from === YEARS.to
              ? YEARS.to
              : `${YEARS.from}-${YEARS.to.slice(2)}`}
          </span>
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
  city: YEARS.to,
  country: "Travel record",
  date: "ADMITTED",
  shape: "circle",
  ink: "magenta",
  tilt: -13,
  x: 0,
  y: 0,
  w: 0,
};

function Header({ as: Title }: { as: "h1" | "h2" }) {
  const f = PASSPORT_FACTS;
  return (
    <header className="pp-top">
      <div className="pp-top-text">
        <p className="sr-only">
          Travel record, {YEARS.from} to {YEARS.to}
        </p>
        <div className="pp-title-row">
          <Title className="pp-title">Passport</Title>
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

/** `heading` is h2 inside a page that has its own h1, like the home page */
export function PassportBook({
  heading = "h2",
  id = "passport",
}: {
  heading?: "h1" | "h2";
  id?: string;
}) {
  return (
    <>
      <InkFilters>
        <RosetteSymbol />
      </InkFilters>
      <PassportScene
        backdrop={<PassportMap />}
        cover={<Cover />}
        end={<BackPage />}
        header={<Header as={heading} />}
        id={id}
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
