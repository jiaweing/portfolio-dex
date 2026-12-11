import days from "@/data/contributions-2026.json";
import { TileMap } from "@/registry/jiaweing/tile-map/tile-map";

// The site's green for most days, and the pink of the 2026 Wrapped page for
// the loudest ones
const INKS = [
  "color-mix(in oklab, var(--foreground) 10%, transparent)",
  "rgb(34 197 94 / 0.35)",
  "rgb(34 197 94 / 0.65)",
  "rgb(34 197 94)",
  "oklch(0.699 0.226 351.9)",
];

export default function TileMapDemo() {
  return (
    <div className="w-full">
      <p className="mb-4 font-semibold text-sm">
        A year on GitHub, 2026{" "}
        <span className="font-normal text-muted-foreground">
          as saved on 30 Nov
        </span>
      </p>
      <TileMap colors={INKS} days={days} />
    </div>
  );
}
