"use client";

import { useRef } from "react";

import { BackToTop } from "@/registry/jiaweing/back-to-top/back-to-top";

// The 25 cities from the site's 2025 Wrapped, in the order of the trips
const CITIES = [
  { name: "Manila", place: "Philippines" },
  { name: "Glasgow", place: "Scotland" },
  { name: "Edinburgh", place: "Scotland" },
  { name: "Inverness", place: "Scotland" },
  { name: "Isle of Skye", place: "Scotland" },
  { name: "Glen Coe", place: "Scotland" },
  { name: "Loch Lomond", place: "Scotland" },
  { name: "Portree", place: "Scotland" },
  { name: "Loch Ness", place: "Scotland" },
  { name: "London", place: "England" },
  { name: "Paris", place: "France" },
  { name: "Milan", place: "Italy" },
  { name: "Bellagio", place: "Italy" },
  { name: "Lugano", place: "Switzerland" },
  { name: "Venice", place: "Italy" },
  { name: "Murano", place: "Italy" },
  { name: "Burano", place: "Italy" },
  { name: "Florence", place: "Italy" },
  { name: "Pisa", place: "Italy" },
  { name: "La Spezia", place: "Italy" },
  { name: "Cinque Terre", place: "Italy" },
  { name: "Rome", place: "Italy" },
  { name: "Vatican City", place: "Vatican" },
  { name: "Batam", place: "Indonesia" },
  { name: "Johor Bahru", place: "Malaysia" },
];

export default function BackToTopDemo() {
  const box = useRef<HTMLDivElement | null>(null);

  return (
    <div className="relative h-80 w-full max-w-sm overflow-hidden rounded-2xl bg-background shadow-sm">
      <div className="h-full overflow-y-auto px-5 py-5" ref={box}>
        <h3 className="font-semibold text-lg tracking-tight">
          Cities visited in 2025
        </h3>
        <p className="mt-1 text-muted-foreground text-sm">
          Scroll down the list and the button shows up.
        </p>
        <ol className="mt-4 flex flex-col gap-1">
          {CITIES.map((city, index) => (
            <li
              className="flex items-baseline gap-3 rounded-lg px-3 py-2 text-sm odd:bg-muted/60"
              key={city.name}
            >
              <span className="w-5 text-muted-foreground text-xs tabular-nums">
                {index + 1}
              </span>
              <span className="font-medium">{city.name}</span>
              <span className="ml-auto text-muted-foreground text-xs">
                {city.place}
              </span>
            </li>
          ))}
        </ol>
      </div>
      {/* The default is fixed to the screen. These classes keep it in the box. */}
      <BackToTop
        className="absolute right-4 bottom-4"
        container={box}
        threshold={120}
      />
    </div>
  );
}
