"use client";

import { alongSag, sagString } from "./geometry";

export function NewYear({ width }: { width: number }) {
  const spacing = 150;
  const string = sagString(width, spacing, 8);
  const flags = alongSag(width, spacing, 8, 5);
  const colors = ["#facc15", "#ec4899", "#38bdf8", "#a78bfa", "#f97316"];
  return (
    <>
      <path
        className="stroke-zinc-400"
        d={string.d}
        fill="none"
        strokeWidth="1"
      />
      {flags.map((f, i) => (
        <path
          d="M -7 0 L 7 0 L 0 15 Z"
          fill={colors[i % colors.length]}
          key={`${f.x}`}
          transform={`translate(${f.x} ${f.y}) rotate(${f.angle})`}
        />
      ))}
    </>
  );
}

export function LunarNewYear({ width }: { width: number }) {
  const spacing = 130;
  const string = sagString(width, spacing, 6);
  return (
    <>
      <path
        className="stroke-red-700/70"
        d={string.d}
        fill="none"
        strokeWidth="1.2"
      />
      {string.lows.map((l, i) => (
        <g
          className="seasonal-sway"
          key={`${l.x}`}
          style={{
            animationDelay: `${i * 0.4}s`,
            transformOrigin: `${l.x}px ${l.y}px`,
          }}
        >
          <line
            className="stroke-yellow-500"
            strokeWidth="1"
            x1={l.x}
            x2={l.x}
            y1={l.y}
            y2={l.y + 4}
          />
          <rect
            className="fill-yellow-500"
            height="2.4"
            rx="0.8"
            width="9"
            x={l.x - 4.5}
            y={l.y + 4}
          />
          <ellipse
            className="fill-red-600"
            cx={l.x}
            cy={l.y + 13.5}
            rx="9"
            ry="7.5"
          />
          <path
            className="stroke-red-800/80"
            d={`M ${l.x} ${l.y + 6.5} v 14 M ${l.x - 4.5} ${l.y + 7.5} c -2 3.5 -2 8.5 0 12 M ${l.x + 4.5} ${l.y + 7.5} c 2 3.5 2 8.5 0 12`}
            fill="none"
            strokeWidth="0.7"
          />
          <rect
            className="fill-yellow-500"
            height="2.4"
            rx="0.8"
            width="9"
            x={l.x - 4.5}
            y={l.y + 20.5}
          />
          <path
            className="stroke-red-600"
            d={`M ${l.x} ${l.y + 23} v 7 M ${l.x - 2} ${l.y + 23.5} v 5.5 M ${l.x + 2} ${l.y + 23.5} v 5.5`}
            strokeWidth="0.9"
          />
        </g>
      ))}
    </>
  );
}

export function Valentines({ width }: { width: number }) {
  const spacing = 140;
  const string = sagString(width, spacing, 7);
  const hearts = alongSag(width, spacing, 7, 4);
  return (
    <>
      <path
        className="stroke-rose-300 dark:stroke-rose-400/60"
        d={string.d}
        fill="none"
        strokeWidth="1"
      />
      {hearts.map((h, i) => (
        <g
          className="seasonal-beat"
          key={`${h.x}`}
          style={{
            animationDelay: `${(i % 5) * 0.3}s`,
            transformOrigin: `${h.x}px ${h.y + 8}px`,
          }}
        >
          <path
            d={`M ${h.x} ${h.y + 14} c -9 -6 -9 -14 -3.5 -14 c 2 0 3 1 3.5 2.5 c 0.5 -1.5 1.5 -2.5 3.5 -2.5 c 5.5 0 5.5 8 -3.5 14 Z`}
            fill={i % 2 === 0 ? "#f43f5e" : "#f9a8d4"}
          />
        </g>
      ))}
    </>
  );
}
