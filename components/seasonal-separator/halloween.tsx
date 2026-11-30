"use client";

import { EDGE, rand } from "./geometry";

export function Halloween({ width }: { width: number }) {
  // One goo layer: a wavy top, drips of varying length, purple blending into lime
  const band = 4;
  let slime = `M 0 ${EDGE - 2}`;
  for (let x = 0; x <= width; x += 30) {
    slime += ` Q ${x + 15} ${EDGE - 4 - rand(x, 21) * 3} ${x + 30} ${EDGE - 2}`;
  }
  slime += ` L ${width} ${EDGE + band}`;
  const step = 24;
  for (let x = width; x > 0; x -= step) {
    const drip = rand(x, 2) > 0.45 ? 5 + rand(x, 3) * 20 : 0;
    const cx = x - step / 2 + (rand(x, 4) - 0.5) * 8;
    const w = 3 + rand(x, 5) * 2;
    if (drip) {
      slime += ` L ${cx + w + 2} ${EDGE + band} Q ${cx + w} ${EDGE + band + 2} ${cx + w - 0.5} ${EDGE + drip}`;
      slime += ` A ${w} ${w} 0 0 1 ${cx - w + 0.5} ${EDGE + drip} Q ${cx - w} ${EDGE + band + 2} ${cx - w - 2} ${EDGE + band}`;
    }
    slime += ` L ${x - step} ${EDGE + band}`;
  }
  slime += " Z";

  const bubbles = Array.from({ length: Math.ceil(width / 70) }, (_, i) => ({
    x: 20 + i * 70 + rand(i, 22) * 40,
    r: 0.8 + rand(i, 23) * 1.2,
  }));

  // Jack-o'-lanterns sitting on the ledge
  const pumpkins = Array.from({ length: Math.ceil(width / 190) }, (_, i) => ({
    x: 70 + i * 190 + rand(i, 14) * 50,
    scale: 0.8 + rand(i, 15) * 0.45,
  }));

  const spiders = Array.from({ length: Math.ceil(width / 260) }, (_, i) => ({
    x: 130 + i * 260 + rand(i, 4) * 60,
    len: 14 + rand(i, 5) * 18,
  }));

  return (
    <>
      <defs>
        <linearGradient
          gradientUnits="userSpaceOnUse"
          id="seasonal-goo"
          spreadMethod="reflect"
          x1="0"
          x2="120"
          y1="0"
          y2="0"
        >
          {/* Short blend zone so the colours never mix into a muddy grey */}
          <stop offset="0" stopColor="#c084fc" />
          <stop offset="0.44" stopColor="#c084fc" />
          <stop offset="0.56" stopColor="#a3e635" />
          <stop offset="1" stopColor="#a3e635" />
        </linearGradient>
      </defs>
      <path d={slime} fill="url(#seasonal-goo)" />
      {bubbles.map((b) => (
        <circle
          className="fill-white/60"
          cx={b.x}
          cy={EDGE + 1}
          key={b.x}
          r={b.r}
        />
      ))}
      {pumpkins.map((p, i) => (
        <g
          key={p.x}
          transform={`translate(${p.x} ${EDGE - 3}) scale(${p.scale})`}
        >
          <path
            className="fill-green-700"
            d="M -1 -15 q 1 -5 4 -6 l 0.8 1.6 q -2 1 -2.4 4.4 Z"
          />
          <ellipse
            className="fill-orange-600"
            cx="-5"
            cy="-7.5"
            rx="6.5"
            ry="7.5"
          />
          <ellipse
            className="fill-orange-600"
            cx="5"
            cy="-7.5"
            rx="6.5"
            ry="7.5"
          />
          <ellipse
            className="fill-orange-500"
            cx="0"
            cy="-7.8"
            rx="5.5"
            ry="8"
          />
          <g
            className="seasonal-twinkle fill-yellow-300"
            style={{
              animationDelay: `${i * 0.45}s`,
              animationDuration: "1.1s",
            }}
          >
            <path d="M -6 -10 l 3 -3 l 1.5 3.5 Z" />
            <path d="M 6 -10 l -3 -3 l -1.5 3.5 Z" />
            <path d="M -6 -5.5 q 6 4.5 12 0 l -2 0.5 l -1 1.3 l -1.5 -1.3 l -1.5 1.3 l -1.5 -1.3 l -1.5 1.3 l -1 -1.3 Z" />
          </g>
        </g>
      ))}
      {spiders.map((s, i) => (
        <g
          className="seasonal-bob"
          key={s.x}
          style={{ animationDelay: `${i * 0.6}s` }}
        >
          <line
            className="stroke-zinc-400"
            strokeWidth="0.8"
            x1={s.x}
            x2={s.x}
            y1={EDGE + 3}
            y2={EDGE + s.len}
          />
          <g
            className="fill-zinc-800 stroke-zinc-800 dark:fill-zinc-200 dark:stroke-zinc-200"
            transform={`translate(${s.x} ${EDGE + s.len + 4})`}
          >
            <ellipse cx="0" cy="0" rx="3.4" ry="4" />
            <circle cx="0" cy="-4.5" r="2.4" />
            {[-1, 1].map((side) =>
              [-3, -1, 1, 3].map((y) => (
                <path
                  d={`M ${side * 2.5} ${y * 0.8} q ${side * 3} -3 ${side * 5.5} ${1 + y * 0.6}`}
                  fill="none"
                  key={`${side}${y}`}
                  strokeWidth="0.8"
                />
              ))
            )}
          </g>
        </g>
      ))}
    </>
  );
}
