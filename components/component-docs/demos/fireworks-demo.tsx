"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Fireworks } from "@/registry/jiaweing/room/fireworks";

export default function FireworksDemo() {
  const [shows, setShows] = useState(0);
  return (
    <div className="relative flex h-96 w-full items-end justify-center overflow-hidden rounded-xl bg-slate-950 p-6">
      <Button onClick={() => setShows((n) => n + 1)} variant="secondary">
        Launch
      </Button>
      <Fireworks sparklers={2} trigger={shows} />
    </div>
  );
}
