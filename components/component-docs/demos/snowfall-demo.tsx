"use client";

import { Snowfall } from "@/registry/jiaweing/room/snowfall";

export default function SnowfallDemo() {
  return (
    <div className="relative h-80 w-full overflow-hidden rounded-xl bg-slate-900">
      <Snowfall density={1.5} />
    </div>
  );
}
