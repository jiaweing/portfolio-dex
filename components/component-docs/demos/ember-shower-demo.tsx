"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmberShower } from "@/registry/jiaweing/room/ember-shower";

export default function EmberShowerDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="relative grid h-80 w-full place-items-center overflow-hidden rounded-xl bg-stone-950">
      <Button onClick={() => setCount((n) => n + 1)} variant="secondary">
        Strike
      </Button>
      <EmberShower trigger={count} />
    </div>
  );
}
