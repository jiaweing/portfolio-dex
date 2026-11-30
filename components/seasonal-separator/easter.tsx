"use client";

import { EDGE, rand } from "./geometry";

export function Easter({ width }: { width: number }) {
  // Grass blades growing up from the edge
  const blades: string[] = [];
  for (let x = 0; x < width; x += 5) {
    const h = 6 + rand(x, 6) * 12;
    const lean = (rand(x, 7) - 0.5) * 6;
    blades.push(
      `M ${x - 2.5} ${EDGE + 2} Q ${x + lean * 0.4} ${EDGE - h * 0.5} ${x + lean} ${EDGE - h} Q ${x + lean * 0.2 + 1} ${EDGE - h * 0.5} ${x + 2.5} ${EDGE + 2} Z`
    );
  }
  const eggs = Array.from({ length: Math.ceil(width / 150) }, (_, i) => ({
    x: 60 + i * 150 + rand(i, 8) * 50,
    tilt: (rand(i, 9) - 0.5) * 30,
    color: ["#f9a8d4", "#fde68a", "#a5f3fc", "#c4b5fd", "#bbf7d0"][i % 5],
  }));
  return (
    <>
      <rect
        className="fill-green-500 dark:fill-green-600"
        height="4"
        width={width}
        x="0"
        y={EDGE - 1}
      />
      {eggs.map((e) => (
        <g
          key={e.x}
          transform={`translate(${e.x} ${EDGE - 7}) rotate(${e.tilt})`}
        >
          <path d="M 0 -9 C 7 -9 7 8 0 8 C -7 8 -7 -9 0 -9 Z" fill={e.color} />
          <path
            className="stroke-white/90"
            d="M -5 -1 L -2.5 1.5 L 0 -1 L 2.5 1.5 L 5 -1"
            fill="none"
            strokeWidth="1.3"
          />
        </g>
      ))}
      <path
        className="fill-green-500 dark:fill-green-600"
        d={blades.join(" ")}
      />
    </>
  );
}
