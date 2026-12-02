/* The room's sound effects lower the music a touch while they play. */

import type { Sound } from "../scene/sound";
import { dipRoomMusic } from "./use-room-music";

/** The room's sound effects, each one lowering the music a touch under it */
export function withMusicDip(sound: Sound): Sound {
  let on = true;
  const dip = (seconds: number) => {
    if (on) {
      dipRoomMusic(seconds);
    }
  };
  return {
    ...sound,
    setOn(value: boolean) {
      on = value;
      sound.setOn(value);
    },
    poke() {
      dip(0.3);
      sound.poke();
    },
    pick() {
      dip(0.4);
      sound.pick();
    },
    unlock() {
      dip(0.7);
      sound.unlock();
    },
    fanfare() {
      dip(1.6);
      sound.fanfare();
    },
  };
}
