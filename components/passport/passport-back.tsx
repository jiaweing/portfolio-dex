import { BY_DISTANCE, PASSPORT_FACTS, YEARS } from "@/lib/passport-data";
import { PassportChart } from "./passport-chart";
import { PageHead } from "./passport-pages";

/* The last page, inside the back cover: the chart of every place from home,
   the totals printed over it, and the years drilled through the foot of the
   page the way a real passport carries its number. */

function Mark({
  label,
  place,
}: {
  label: string;
  place: { city: string; km: number } | undefined;
}) {
  if (!place) {
    return null;
  }
  return (
    <div className="pp-far">
      <dt className="pp-label">{label}</dt>
      <dd>
        <span className="pp-far-city">{place.city}</span>
        <span className="pp-far-km">{place.km.toLocaleString("en")} km</span>
      </dd>
    </div>
  );
}

// Each figure five holes wide and seven tall, a row at a time
const FIGURES: Record<string, string> = {
  0: "01110 10001 10001 10001 10001 10001 01110",
  1: "00100 01100 00100 00100 00100 00100 01110",
  2: "01110 10001 00001 00110 01000 10000 11111",
  3: "11110 00001 00001 01110 00001 00001 11110",
  4: "00010 00110 01010 10010 11111 00010 00010",
  5: "11111 10000 11110 00001 00001 10001 01110",
  6: "01110 10000 10000 11110 10001 10001 01110",
  7: "11111 00001 00010 00100 00100 01000 01000",
  8: "01110 10001 10001 01110 10001 10001 01110",
  9: "01110 10001 10001 01111 00001 00001 01110",
  "-": "00000 00000 00000 01110 00000 00000 00000",
};
// From one figure to the next, in holes
const FIGURE_STEP = 7;

/** A line of figures drilled through the page in small holes. `label` is
    what it says to screen readers. */
function Perforation({ text, label }: { text: string; label: string }) {
  const holes = [...text]
    .flatMap((figure, at) =>
      (FIGURES[figure] ?? "")
        .split(" ")
        .flatMap((row, y) =>
          [...row].map((hole, x) =>
            hole === "1" ? `M${at * FIGURE_STEP + x + 1} ${y + 1}h0` : ""
          )
        )
    )
    .join("");
  return (
    <svg
      aria-label={label}
      className="pp-perf"
      role="img"
      viewBox={`0 0 ${text.length * FIGURE_STEP - 1} 8.4`}
    >
      <title>{label}</title>
      <path
        className="pp-perf-edge"
        d={holes}
        transform="translate(0.16 0.2)"
      />
      <path className="pp-perf-hole" d={holes} />
    </svg>
  );
}

export function BackPage({ number }: { number: number }) {
  const { places, countries } = PASSPORT_FACTS;
  return (
    <section aria-label="Every place from home" className="pp-page pp-back">
      <PassportChart />
      <PageHead number={number} title="From home" />
      <p className="pp-back-total">
        {places} places, <br />
        {countries} countries
      </p>
      <dl className="pp-fars">
        <Mark label="Furthest" place={BY_DISTANCE.at(-1)} />
        <Mark label="Nearest" place={BY_DISTANCE[0]} />
      </dl>
      <Perforation
        label={`Stamped ${YEARS.from} to ${YEARS.to}`}
        text={`${YEARS.from}-${YEARS.to}`}
      />
    </section>
  );
}
