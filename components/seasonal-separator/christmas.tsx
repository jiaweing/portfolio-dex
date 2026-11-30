"use client";

import { alongSag, EDGE, rand, sagString } from "./geometry";

export function Christmas({ width }: { width: number }) {
  // A low snowdrift: gentle rolling top smoothed through midpoints
  const step = 46;
  const tops: { x: number; y: number }[] = [];
  for (let x = -step; x <= width + step * 2; x += step) {
    tops.push({ x, y: EDGE - 3 - rand(x, 1) * 6 });
  }
  let snow = `M ${tops[0].x} ${EDGE + 3} L ${tops[0].x} ${tops[0].y}`;
  for (let i = 1; i < tops.length - 1; i++) {
    const midX = (tops[i].x + tops[i + 1].x) / 2;
    const midY = (tops[i].y + tops[i + 1].y) / 2;
    snow += ` Q ${tops[i].x} ${tops[i].y} ${midX} ${midY}`;
  }
  snow += ` L ${width + step * 2} ${EDGE + 3} Z`;

  // A few icicles hanging off the drift
  const icicles: string[] = [];
  for (let x = 20; x < width; x += 26) {
    if (rand(x, 11) < 0.55) continue;
    const len = 4 + rand(x, 12) * 9;
    const w = 2 + rand(x, 13) * 2;
    icicles.push(
      `M ${x - w} ${EDGE + 2} L ${x + w} ${EDGE + 2} L ${x} ${EDGE + 2 + len} Z`
    );
  }

  const spacing = 110;
  const wire = sagString(width, spacing, 9, EDGE + 3);
  const bulbs = alongSag(width, spacing, 9, 3);
  const colors = ["#ef4444", "#22c55e", "#facc15", "#3b82f6"];

  return (
    <>
      <path className="fill-white drop-shadow-sm dark:fill-zinc-100" d={snow} />
      <path
        className="fill-sky-100 dark:fill-sky-200/80"
        d={icicles.join(" ")}
      />
      <path
        className="stroke-zinc-500/60"
        d={wire.d}
        fill="none"
        strokeWidth="1.2"
      />
      {bulbs.map((b, i) => (
        <g
          key={`${b.x}`}
          transform={`translate(${b.x} ${b.y + 3}) rotate(${b.angle})`}
        >
          <rect
            className="fill-zinc-600"
            height="4"
            rx="1"
            width="4"
            x="-2"
            y="0"
          />
          <ellipse
            className="seasonal-twinkle"
            cx="0"
            cy="8"
            fill={colors[i % colors.length]}
            rx="3.2"
            ry="4.6"
            style={{ animationDelay: `${(i % 7) * 0.35}s` }}
          />
        </g>
      ))}
    </>
  );
}
