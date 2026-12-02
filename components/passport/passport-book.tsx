import Image from "next/image";
import Link from "next/link";
import { InteractiveBook } from "@/components/ui/interactive-book";
import { OBSERVATIONS, PASSPORT_FACTS, STAMP_PAGES } from "@/lib/passport-data";
import { InkFilters, PassportStamp } from "./stamp";
import "./passport.css";

/* The passport on /passport: a real book. The cover swings open on the
   observations and the data page, and every press turns a page of stamps.
   On a phone it shows one page at a time. */

function Cover() {
  return (
    <div className="pp-cover">
      <p className="pp-cover-name">Jia Wei Ng</p>
      <svg aria-hidden="true" className="pp-cover-globe" viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={44} />
        <ellipse cx={50} cy={50} rx={18} ry={44} />
        <path d="M50 6V94M6 50H94M12 30H88M12 70H88" />
      </svg>
      <div>
        <p className="pp-cover-title">Passport</p>
        <p className="pp-cover-sub">Travel record</p>
      </div>
      <svg aria-hidden="true" className="pp-cover-chip" viewBox="0 0 40 26">
        <rect height={24} rx={2} width={38} x={1} y={1} />
        <circle cx={20} cy={13} r={6} />
        <path d="M1 13H14M26 13H39" />
      </svg>
    </div>
  );
}

function PageHead({ title, number }: { title: string; number: number }) {
  return (
    <header className="pp-head">
      <span>{title}</span>
      <span>{number}</span>
    </header>
  );
}

function Field({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="pp-field">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function DataPage() {
  const f = PASSPORT_FACTS;
  return (
    <section aria-label="Data page" className="pp-page pp-data">
      <PageHead number={2} title="Passport" />
      <div className="pp-data-top">
        <div className="pp-photo">
          <Image
            alt="Jia Wei Ng"
            fill
            sizes="(min-width: 768px) 140px, 30vw"
            src="/images/avatars/jiawei.jpg"
          />
        </div>
        <dl className="pp-fields pp-fields-one">
          <Field label="Surname" value={f.surname.toUpperCase()} />
          <Field label="Given names" value={f.givenNames.toUpperCase()} />
          <Field label="Home" value={f.home} />
        </dl>
      </div>
      <dl className="pp-fields pp-fields-two">
        <Field label="Places stamped" value={f.places} />
        <Field label="Countries" value={f.countries} />
        <Field label="Longest flight" value={f.longestFlight} />
        <Field label="Spent on travel, 2025" value={f.spent} />
        <div className="pp-field pp-field-wide">
          <dt>Wonders of the World</dt>
          <dd>{f.wonders}</dd>
        </div>
      </dl>
      <div className="pp-sign">
        <span className="pp-signature">Jia Wei</span>
        <span className="pp-label">Signature of bearer</span>
      </div>
      <div aria-hidden="true" className="pp-band" />
    </section>
  );
}

function ObservationsPage() {
  return (
    <section aria-label="Observations" className="pp-page pp-notes">
      <PageHead number={1} title="Observations" />
      <p className="pp-label pp-notes-kicker">First times, 2025</p>
      <ol className="pp-notes-list">
        {OBSERVATIONS.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ol>
      <p className="pp-notes-body">
        Every stamp is a place my 2025 Wrapped listed. It kept the places, not
        the days, so each stamp carries the year only.
      </p>
      <Link className="pp-source" href="/2025">
        <span className="pp-label">Source</span>
        <span>2025 Wrapped</span>
      </Link>
    </section>
  );
}

function StampPage({ page, number }: { page: number; number: number }) {
  const stamps = STAMP_PAGES[page] ?? [];
  const before = STAMP_PAGES.slice(0, page).flat().length;
  return (
    <section aria-label={`Stamps, page ${number}`} className="pp-page">
      <PageHead number={number} title="Stamps" />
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

function EmptyPage({ number }: { number: number }) {
  return (
    <section aria-label="Empty page" className="pp-page pp-empty">
      <PageHead number={number} title="Stamps" />
      <p>Room for the next stamp</p>
    </section>
  );
}

/** The inside of the back cover */
function BackPage() {
  return (
    <section aria-label="Back of the passport" className="pp-page pp-back">
      <p className="pp-label">Travel record</p>
      <p className="pp-back-line">
        {PASSPORT_FACTS.places} places, {PASSPORT_FACTS.countries} countries.
        More pages to fill.
      </p>
    </section>
  );
}

export function PassportBook() {
  return (
    <div className="pp-book">
      <InkFilters />
      <InteractiveBook
        aspect={7 / 5}
        cover={<Cover />}
        coverClassName="pp-cover-face"
        end={<BackPage />}
        label="Jia Wei's passport"
        maxPageWidth={440}
        openLabel="Open the passport"
        pageClassName="pp-paper"
        pages={[
          <ObservationsPage key="notes" />,
          <DataPage key="data" />,
          <StampPage key="s1" number={3} page={0} />,
          <StampPage key="s2" number={4} page={1} />,
          <StampPage key="s3" number={5} page={2} />,
          <EmptyPage key="empty" number={6} />,
        ]}
      />
    </div>
  );
}
