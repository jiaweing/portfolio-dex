import type { Kit, Logos } from "./builders/base";
import { buildBed } from "./builders/bed";
import { buildBossChair, buildSupplyCrate } from "./builders/chair-and-crate";
import { buildDoorWall } from "./builders/door-wall";
import { buildDrawersAndTheFan } from "./builders/drawers";
import { buildDeskEnd, buildWardrobe } from "./builders/far-corner";
import { buildFootOfTheBed } from "./builders/foot-of-bed";
import { buildGuestCorner } from "./builders/guest-corner";
import { buildHighShelfAndItsTrophies } from "./builders/high-shelf";
import { buildLightSwitch } from "./builders/light-switch";
import { buildFloorLight, buildScreenGlow } from "./builders/lights";
import { buildMainDesk } from "./builders/main-desk";
import { createKit, dimKit, placeTags, sealKit } from "./builders/make-kit";
import { buildOnTheMalm } from "./builders/on-the-malm";
import { buildMic, buildPC } from "./builders/pc-and-mic";
import { buildSecondDesk } from "./builders/second-desk";
import { buildShell } from "./builders/shell";
import { buildWaves } from "./builders/waves";
import { buildWindowWall } from "./builders/window-wall";
import type { Mats } from "./kit";
import { outdoors } from "./lights-out";
import type { Screens } from "./screens";
import { buildSecrets } from "./secrets";

/* The room itself. It follows the real one, wall by wall, and the gear on
   the desks follows the gear page. The window wall has both desks in one
   line, both brown standing desks: the main desk on the left with its three
   screens on arms, one stood on end, and the SM7B on a low arm, then the
   second desk in front of the curtain with the Dell and the Acer on its
   end, an ALEX under its right end, and the white chair, running all the
   way into the corner. The high
   shelf and the air conditioner sit above. The wardrobe stands on the next
   wall, just past the end of that desk, with the neon on top. Then the
   queen bed along the far wall, with its row of plush toys under the wavy
   light, and a third ALEX at its foot. The TV and the door close the loop,
   and the IKEA MALM and two ALEX units run along the left wall from the
   end of the main desk. The mess is left out. Sizes are in metres, more or
   less. */

export function buildRoom(
  mats: Mats,
  screens: Screens,
  logos: Logos,
  /** Dresses the room up before it is welded: the December decorations */
  decorate?: (k: Kit) => void,
  /** The secrets found on earlier visits: what they left is still here */
  had?: readonly string[]
) {
  const made = createKit(mats, screens, logos, Boolean(decorate), had);
  const { k, lit } = made;
  const { root, actors, idles, walls, secrets, power } = k;
  buildShell(k);
  const { glass, holdCurtains } = buildWindowWall(k);
  buildMainDesk(k);
  buildFloorLight(k);
  buildScreenGlow(k);
  buildPC(k);
  buildMic(k);
  buildHighShelfAndItsTrophies(k);
  buildDrawersAndTheFan(k);
  buildSecondDesk(k);
  buildWardrobe(k);
  buildDeskEnd(k);
  buildBed(k);
  buildFootOfTheBed(k);
  buildOnTheMalm(k);
  const { doorway } = buildDoorWall(k);
  buildWaves(k);
  buildLightSwitch(k);
  buildBossChair(k);
  buildSupplyCrate(k);
  buildGuestCorner(k);
  buildSecrets(k);
  decorate?.(k);
  // What is fixed to the standing desks rides with their tops, and the
  // rest is welded into one piece
  sealKit(made);

  // Lights off reaches everything that shines by itself, after each thing
  // has set its own colour for the frame
  outdoors(glass);
  dimKit(made);

  placeTags(made);

  return {
    root,
    actors,
    walls: Object.values(walls),
    glass,
    /** The doorway's picture of the sky (outside/doorway.ts) */
    doorway,
    holdCurtains,
    secrets,
    power,
    /** The room's own glow, which the figures count as solid */
    glow: lit.glow,
    /** The guestbook on its lectern */
    book: k.refs.book,
    /** Things that move without being asked */
    idle: (time: number, dt: number) => {
      for (const fn of idles) {
        fn(time, dt);
      }
    },
  };
}

export type Room = ReturnType<typeof buildRoom>;
