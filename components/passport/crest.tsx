/* The passport's emblem and its security print, drawn in code: a globe in
   a laurel wreath with a plane in orbit, and the spun rosette that sits
   under the stamps. */

const CX = 100;
const CY = 104;
const WREATH = 80;
const GLOBE = 44;

const rad = (deg: number) => (deg * Math.PI) / 180;
const fix = (n: number) => Math.round(n * 100) / 100;

/** A point on the wreath, `phi` degrees round from the bottom, clockwise */
const onWreath = (phi: number) => ({
  x: fix(CX - WREATH * Math.sin(rad(phi))),
  y: fix(CY + WREATH * Math.cos(rad(phi))),
});

const LEAF = "M0 0C4 -5.4 10 -5.6 15 0C10 5.6 4 5.4 0 0Z";
const LEAF_STEPS = Array.from({ length: 10 }, (_, i) => 20 + i * 14);
const PLANE =
  "M0 -8L1.8 -2.4L8.5 1.2V3.2L1.8 1.6L1.4 5.4L3.6 7V8.4L0 7.4L-3.6 8.4V7L-1.4 5.4L-1.8 1.6L-8.5 3.2V1.2L-1.8 -2.4Z";
const STAR =
  "M0 -6.5L1.6 -2.1L6.2 -2L2.6 0.9L3.8 5.3L0 2.8L-3.8 5.3L-2.6 0.9L-6.2 -2L-1.6 -2.1Z";

function Branch({ paint }: { paint: string }) {
  const from = onWreath(12);
  const to = onWreath(152);
  return (
    <g>
      <path
        d={`M${from.x} ${from.y}A${WREATH} ${WREATH} 0 0 1 ${to.x} ${to.y}`}
        fill="none"
        stroke={paint}
        strokeLinecap="round"
        strokeWidth={1.6}
      />
      {LEAF_STEPS.map((phi) => {
        const at = onWreath(phi);
        // The way the branch grows at this point
        const grows = fix(
          (Math.atan2(-Math.sin(rad(phi)), -Math.cos(rad(phi))) * 180) / Math.PI
        );
        return (
          <g
            fill={paint}
            key={phi}
            transform={`translate(${at.x} ${at.y}) rotate(${grows})`}
          >
            <path d={LEAF} transform="rotate(-34)" />
            <path d={LEAF} transform="rotate(34)" />
          </g>
        );
      })}
    </g>
  );
}

const chord = (dy: number) => fix(Math.sqrt(GLOBE * GLOBE - dy * dy));

/**
 * The emblem. In foil it is stamped in gold on the cover; in ink it takes
 * the colour of the text around it.
 */
export function Crest({
  foil = false,
  className,
}: {
  foil?: boolean;
  className?: string;
}) {
  const paint = foil ? "url(#pp-foil)" : "currentColor";
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 200 200">
      {foil && (
        <defs>
          <linearGradient
            gradientUnits="userSpaceOnUse"
            id="pp-foil"
            x1={20}
            x2={180}
            y1={10}
            y2={190}
          >
            <stop offset="0" stopColor="#b98a3c" />
            <stop offset="0.22" stopColor="#f8e6a8" />
            <stop offset="0.42" stopColor="#c9993f" />
            <stop offset="0.62" stopColor="#fdf1c4" />
            <stop offset="0.82" stopColor="#b88432" />
            <stop offset="1" stopColor="#ecd08a" />
          </linearGradient>
        </defs>
      )}
      <Branch paint={paint} />
      <g transform="translate(200 0) scale(-1 1)">
        <Branch paint={paint} />
      </g>
      <path
        d={STAR}
        fill={paint}
        transform={`translate(${CX} ${CY - WREATH - 6})`}
      />

      {/* The far half of the orbit, then the globe over it, then the near half */}
      <g
        fill="none"
        stroke={paint}
        strokeLinecap="round"
        transform={`rotate(-20 ${CX} ${CY})`}
      >
        <ellipse cx={CX} cy={CY} opacity={0.55} rx={63} ry={16} />
      </g>
      <g transform={`rotate(-12 ${CX} ${CY})`}>
        <circle className="pp-crest-globe" cx={CX} cy={CY} r={GLOBE} />
        <g fill="none" stroke={paint} strokeWidth={1.5}>
          <circle cx={CX} cy={CY} r={GLOBE} strokeWidth={2.2} />
          <ellipse cx={CX} cy={CY} rx={15} ry={GLOBE} />
          <ellipse cx={CX} cy={CY} rx={31} ry={GLOBE} />
          <path
            d={[0, -16, 16, -31, 31]
              .map((dy) => `M${CX - chord(dy)} ${CY + dy}H${CX + chord(dy)}`)
              .join("")}
          />
          <path d={`M${CX} ${CY - GLOBE}V${CY + GLOBE}`} />
        </g>
      </g>
      <g transform={`rotate(-20 ${CX} ${CY})`}>
        <path
          d={`M${CX - 63} ${CY}A63 16 0 0 0 ${CX + 63} ${CY}`}
          fill="none"
          stroke={paint}
          strokeLinecap="round"
          strokeWidth={2}
        />
        <path
          d={PLANE}
          fill={paint}
          transform={`translate(${CX + 63} ${CY - 3}) scale(1.05)`}
        />
      </g>
    </svg>
  );
}

/** A spun rosette, the kind engraved under banknotes and visa pages */
function rosette(lobes: number, turns: number, reach: number) {
  const outer = 100;
  const inner = (outer * turns) / lobes;
  const arm = outer - inner;
  const points: string[] = [];
  const steps = lobes * 30;
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns;
    const x = arm * Math.cos(t) + reach * Math.cos((arm / inner) * t);
    const y = arm * Math.sin(t) - reach * Math.sin((arm / inner) * t);
    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M${points.join("L")}Z`;
}

const ROSETTE = [
  { id: "eight", d: rosette(8, 3, 37) },
  { id: "twelve", d: rosette(12, 5, 41) },
  { id: "seven", d: rosette(7, 2, 28) },
];

/** Drawn once per page, then stamped wherever a page wants it */
export function RosetteSymbol() {
  return (
    <symbol id="pp-rosette" viewBox="-102 -102 204 204">
      <g fill="none" stroke="currentColor" strokeWidth={0.45}>
        {ROSETTE.map((ring) => (
          <path d={ring.d} key={ring.id} />
        ))}
      </g>
    </symbol>
  );
}

export function Rosette({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="-102 -102 204 204">
      {/* Placed by hand: without a place it starts in the middle of the box
          and only a quarter of it shows */}
      <use height={204} href="#pp-rosette" width={204} x={-102} y={-102} />
    </svg>
  );
}
