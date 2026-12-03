"use client";

import {
  VolumeOffIcon as SoundOff,
  VolumeHighIcon as SoundOn,
} from "hugeicons-react";
import { Button } from "@/components/ui/button";
import { useSiteSounds } from "@/hooks/use-site-sounds";
import { switchSounds } from "./cue";

/** Turns the interface sounds off and back on */
export function SoundToggle() {
  const [on] = useSiteSounds();

  return (
    <Button
      aria-label={on ? "Sounds on. Turn off." : "Sounds off. Turn on."}
      aria-pressed={on}
      data-site-chrome="button"
      data-site-sounds="off"
      onClick={() => switchSounds(!on)}
      title={on ? "Sounds on" : "Sounds off"}
      variant="ghost"
    >
      {on ? <SoundOn className="h-4 w-4" /> : <SoundOff className="h-4 w-4" />}
    </Button>
  );
}
