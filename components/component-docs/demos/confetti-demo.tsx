"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Confetti } from "@/registry/jiaweing/room/confetti";

export default function ConfettiDemo() {
  const [count, setCount] = useState(0);
  return (
    <div className="relative grid h-80 w-full place-items-center overflow-hidden rounded-xl">
      <Button onClick={() => setCount((n) => n + 1)}>Celebrate</Button>
      <Confetti trigger={count} />
    </div>
  );
}
