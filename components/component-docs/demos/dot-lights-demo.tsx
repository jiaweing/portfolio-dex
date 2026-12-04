"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DotLights } from "@/registry/jiaweing/room/dot-lights";

export default function DotLightsDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="relative flex h-72 w-full items-end justify-center overflow-hidden rounded-xl bg-slate-950 p-6">
      <Button onClick={() => setCount((n) => n + 1)} variant="secondary">
        Replay
      </Button>
      <DotLights text="2027" trigger={count} />
    </div>
  );
}
