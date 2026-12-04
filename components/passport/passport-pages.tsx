import Image from "next/image";
import Link from "next/link";
import { PASSPORT_FACTS, STAMP_PAGES, YEARS } from "@/lib/passport-data";
import { Crest, Rosette } from "./crest";
import { CoverEmblem } from "./cover-emblem";
import { PassportStamp } from "./stamp";

/* Every page of the passport on /passport, and its cover. */

/** The cover, set out like the real one: the country over two lines, the
    emblem, PASSPORT, and the chip symbol every biometric passport carries */
export function Cover() {
  return (
    <div className="pp-cover">
      <p className="pp-cover-top">
        <span>Republic of</span>
        <span className="pp-cover-nation">Singapore</span>
      </p>
      <CoverEmblem className="pp-cover-crest" />
      <p className="pp-cover-title">Passport</p>
      <svg
        aria-hidden="true"
        className="pp-cover-chip"
        viewBox="-111.5625 24.75 433.125 247.5"
      >
        <path d="M-111.5625 24.75V136.125H23.54A82.5 82.5 0 0 1 105 66A82.5 82.5 0 0 1 186.5 136.125H321.5625V24.75ZM105 90.75A57.75 57.75 0 0 0 47.25 148.5A57.75 57.75 0 0 0 105 206.25A57.75 57.75 0 0 0 162.75 148.5A57.75 57.75 0 0 0 105 90.75ZM-111.5625 160.875V272.25H321.5625V160.875H186.46A82.5 82.5 0 0 1 105 231A82.5 82.5 0 0 1 23.5 160.875Z" />
      </svg>
    </div>
  );
}

function PageHead({ title, number }: { title: string; number: number }) {
  return (
    <header className="pp-head">
      <span>{title}</span>
      <span className="pp-head-no">{number}</span>
    </header>
  );
}

/** The faint security print every page carries */
function Watermark() {
  return <Rosette className="pp-watermark" />;
}

/** The request printed inside the cover. Like the identity page it is
    printed landscape, across the page, so the two read together when the
    book is turned a quarter. */
export function NoticePage() {
  return (
    <section aria-label="Notice" className="pp-page pp-land-page">
      <Watermark />
      <div className="pp-land pp-notice">
        <div className="pp-notice-seal">
          <Crest className="pp-notice-crest" />
          <p className="pp-notice-kicker">Travel record</p>
        </div>
        <div className="pp-notice-words">
          <p className="pp-notice-text">
            The bearer of this passport asks all whom it may concern to let him
            pass freely, linger over one more coffee, and take far too many
            photos of the view.
          </p>
          <p className="pp-notice-from">Issued in Singapore</p>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string | number;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "pp-field pp-field-wide" : "pp-field"}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** The two lines a passport reader scans, spelled the way they spell */
function machineLines() {
  const f = PASSPORT_FACTS;
  const pad = (text: string, size: number) =>
    text
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, "<")
      .padEnd(size, "<")
      .slice(0, size);
  return [
    pad(`P<SGP${f.surname}<<${f.givenNames}`, 40),
    pad(`${YEARS.to}<${f.places}PLACES<${f.countries}COUNTRIES`, 40),
  ];
}

/** The identity page, printed landscape across the page as in a real
    passport: spine along the top, machine lines along the bottom. The scene
    turns the book a quarter while it is open, so it reads the right way up. */
export function DataPage() {
  const f = PASSPORT_FACTS;
  return (
    <section aria-label="Data page" className="pp-page pp-land-page">
      <Watermark />
      <div className="pp-land pp-data">
        <PageHead number={2} title="Passport" />
        <div className="pp-data-body">
          <div className="pp-data-side">
            <div className="pp-photo">
              <Image
                alt="Jia Wei Ng"
                fill
                // Small, and in view the moment the cover opens, so it is
                // never seen loading
                loading="eager"
                sizes="(min-width: 768px) 160px, 30vw"
                src="/images/avatars/jiawei.jpg"
              />
            </div>
          </div>
          <dl className="pp-fields">
            <Field label="Surname" value={f.surname.toUpperCase()} />
            <Field label="Given names" value={f.givenNames.toUpperCase()} />
            <Field label="Home" value={f.home} />
            <Field label="Places stamped" value={f.places} />
            <Field label="Countries" value={f.countries} />
            <Field label="Longest flight" value={f.longestFlight} />
            <Field label="Spent on travel, 2025" value={f.spent} />
            <Field label="Wonders of the World" value={f.wonders} wide />
          </dl>
        </div>
        <div className="pp-sign">
          <span className="pp-signature">Jia Wei</span>
          <span className="pp-label">Signature of bearer</span>
        </div>
        <div aria-hidden="true" className="pp-mrz">
          {machineLines().map((line) => (
            <span key={line}>{line}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

export function StampPage({ page, number }: { page: number; number: number }) {
  const stamps = STAMP_PAGES[page] ?? [];
  const before = STAMP_PAGES.slice(0, page).flat().length;
  return (
    <section aria-label={`Stamps, page ${number}`} className="pp-page">
      <Watermark />
      <PageHead number={number} title="Visas" />
      <ul className="pp-stamp-list">
        {stamps.map((stamp, i) => (
          <li
            className={`pp-stamp pp-ink-${stamp.ink}`}
            key={stamp.city}
            style={{
              left: `${stamp.x}%`,
              top: `${(stamp.y / 140) * 100}%`,
              width: `${stamp.w}%`,
              transform: `rotate(${stamp.tilt}deg)`,
            }}
          >
            <PassportStamp index={before + i} stamp={stamp} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ObservationsPage({
  notes,
  number,
}: {
  notes: string[];
  number: number;
}) {
  return (
    <section aria-label="Observations" className="pp-page pp-notes">
      <Watermark />
      <PageHead number={number} title="Observations" />
      <p className="pp-notes-title">First times, 2025</p>
      <ol className="pp-notes-list">
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ol>
      <p className="pp-notes-body">
        The stamps come from my 2025 Wrapped and my travel vlogs. Neither kept
        the days, so each stamp carries the year only. Hat Yai has no vlog yet,
        so it carries none.
      </p>
      <div className="pp-sources">
        <Link className="pp-source" href="/2025">
          <span className="pp-label">Source</span>
          <span>2025 Wrapped</span>
        </Link>
        <a
          className="pp-source"
          href="https://www.youtube.com/@iam_jiawei"
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="pp-label">Source</span>
          <span>Travel vlogs</span>
        </a>
      </div>
    </section>
  );
}

export function EmptyPage({ number }: { number: number }) {
  return (
    <section aria-label="Empty page" className="pp-page pp-empty">
      <Watermark />
      <PageHead number={number} title="Visas" />
      <div className="pp-empty-slot">
        <p>Room for the next stamp</p>
      </div>
    </section>
  );
}

/** The inside of the back cover */
export function BackPage() {
  return (
    <section aria-label="Back of the passport" className="pp-page pp-back">
      <Watermark />
      <p className="pp-label">Travel record</p>
      <p className="pp-back-line">
        {PASSPORT_FACTS.places} places, {PASSPORT_FACTS.countries} countries.
        More pages to fill.
      </p>
    </section>
  );
}
