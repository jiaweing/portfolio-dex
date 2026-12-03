import type { WrappedData } from "../../types";
import type { SkyPhase } from "../season";
import {
  type Fonts,
  type Screen,
  type SkyGuest,
  screen,
  typefaces,
} from "./screens/canvas";
import { createGalaxy } from "./screens/galaxy";
import { createGuestScreens } from "./screens/guest";
import { createMonitors } from "./screens/monitors";
import { createPanels } from "./screens/panels";
import { createSigns } from "./screens/signs";
import { paintSky, SKY_H, SKY_W } from "./sky";

/** Canvas pixels for each unit of the sky */
const SKY_PX = 1.3;

/* Everything in the room that shows a picture: the screens, the signs and
   the frame. Each one is a small canvas drawn with the page's own fonts and
   inks. The data screens can be redrawn part way (0 to 1), so they can fill
   in when they are switched on. */

export function createScreens(
  data: WrappedData,
  fonts: Fonts,
  /** The name over the door; the site's own when left out */
  name?: string
) {
  const type = typefaces(fonts);

  /* The two desk monitors share one picture, cut down the middle */
  const { left, right, drawMonitors, glitch } = createMonitors(data, type);
  const { tv, posts, code, hills, phone } = createPanels(data, type);
  const galaxy = createGalaxy(type);
  const {
    sign,
    dream,
    hello,
    photo,
    diploma,
    secretlab,
    secretlabInk,
    n71,
    zed,
  } = createSigns(type, name);
  const { guestBook, guestStats } = createGuestScreens(type);

  /* The sky outside the window, by day and by night. Drawn at a little
     more than one pixel per unit. */
  /** Something passing the window during a live event, drawn over the view */
  let passing: SkyGuest | null = null;
  const sky = (phase: SkyPhase) =>
    // Here the second number is the time, so the clouds drift
    screen(SKY_W * SKY_PX, SKY_H * SKY_PX, (ctx, time) => {
      ctx.setTransform(SKY_PX, 0, 0, SKY_PX, 0, 0);
      paintSky(ctx, phase, time);
      passing?.(ctx, phase);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    });

  const all = {
    left,
    right,
    drawMonitors,
    glitch,
    tv,
    posts,
    code,
    hills,
    phone,
    galaxy,
    sign,
    dream,
    hello,
    photo,
    diploma,
    n71,
    zed,
    secretlab,
    secretlabInk,
    guestBook,
    guestStats,
    skies: {
      dawn: sky("dawn"),
      day: sky("day"),
      dusk: sky("dusk"),
      night: sky("night"),
    } satisfies Record<SkyPhase, Screen>,
  };

  const dispose = () => {
    left.dispose();
    right.dispose();
    guestBook.dispose();
    for (const value of [...Object.values(all), ...Object.values(all.skies)]) {
      if (typeof value === "object" && "tex" in value) {
        value.tex.dispose();
      }
    }
  };

  /** Moves the sky that is showing along, a few times a second: the clouds
      drift, the stars twinkle. The snow is not in this picture: it falls
      among the blocks outside (outside.ts). */
  let skyAt = -1;
  const snow = (time: number, phase: SkyPhase) => {
    if (passing || time - skyAt > 0.25) {
      skyAt = time;
      all.skies[phase].draw(time);
    }
  };
  /** Puts a guest in the window's view, or with null takes it out again */
  const setPassing = (
    guest: SkyGuest | null,
    time: number,
    phase: SkyPhase
  ) => {
    passing = guest;
    all.skies[phase].draw(time);
  };

  return { ...all, snow, setPassing, dispose };
}

export type Screens = ReturnType<typeof createScreens>;
