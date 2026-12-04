"use client";

import { VinylFigure } from "@/registry/jiaweing/room/vinyl-figure";

export default function VinylFigureDemo() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-4">
      <div className="h-64">
        <VinylFigure holding="cup" />
      </div>
      <div className="h-64">
        <VinylFigure variant="gold" />
      </div>
    </div>
  );
}
