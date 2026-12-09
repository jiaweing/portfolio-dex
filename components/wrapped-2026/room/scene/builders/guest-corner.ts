import { guestFeed } from "../../guest-feed";
import { box } from "../kit";
import { arc } from "../motion";
import { C, D, type Kit } from "./base";
import { buildBook } from "./guest-book";
import { group, picture } from "./util";

/* The corner for visitors, by the door, between the ALEX units and the
   door frame: the guestbook lying open on a lectern, and over it a small
   screen with the room's global numbers. The book is the guestbook page's
   own signatures, each where its owner put it, and it comes up off the
   lectern to be read and signed; the screen shows everyone's numbers. */

/** Where the lectern stands, and the way its book faces: into the room */
const LECTERN = { x: 0.38, z: 3.0, face: Math.atan2(0.6, -0.8) };
/** The screen on the door wall, left of the door frame */
const SCREEN = { x: 0.38, y: 1.44, w: 0.5, h: 0.3125 };

export function buildGuestCorner(k: Kit) {
  const { root, add, screens, walls, idles } = k;

  /* The lectern: a foot, a post and a sloped top with a lip to hold the
     book. It faces +z here, and is turned to face into the room. */
  const lectern = group(root, [LECTERN.x, 0, LECTERN.z], true);
  lectern.rotation.y = LECTERN.face;
  box(lectern, C.woodDark, [0.38, 0.035, 0.3], [0, 0, 0], {
    r: 0.012,
    corner: 0.03,
  });
  box(lectern, C.woodDark, [0.07, 0.86, 0.07], [0, 0.035, 0], { r: 0.012 });
  const desk = group(lectern, [0, 0.9, 0]);
  desk.rotation.x = 0.42;
  box(desk, C.wood, [0.52, 0.03, 0.38], [0, 0, 0], {
    r: 0.01,
    corner: 0.03,
  });
  box(desk, C.woodDark, [0.52, 0.045, 0.022], [0, 0.03, 0.18], { r: 0.008 });

  // The book lies open on it, until somebody picks it up (core/book.ts)
  const rest = group(desk, [0, 0.03, -0.01]);
  k.refs.book = buildBook(rest, screens.guestBook);

  add("guestbook", lectern, {
    collect: false,
    hit: [0.56, 1.2, 0.46],
    hitAt: [0, 0.6, 0],
    top: 1.26,
    zoom: 1.9,
    az: 150,
    // It stands on the floor: it does not float up under the pointer
    fixed: true,
    cue: "page",
  });

  /* The screen over it, on the door wall */
  const s = walls.s.node;
  const tv = group(s, [SCREEN.x, SCREEN.y, D - 0.02], true);
  box(tv, C.black, [SCREEN.w + 0.03, SCREEN.h + 0.03, 0.025], [0, 0, 0], {
    corner: 0.012,
  });
  picture(
    tv,
    screens.guestStats.tex,
    SCREEN.w,
    SCREEN.h,
    [0, (SCREEN.h + 0.03) / 2, -0.0135],
    Math.PI,
    false,
    0.008
  );
  add("stats", tv, {
    collect: false,
    hit: [SCREEN.w + 0.08, SCREEN.h + 0.08, 0.1],
    hitAt: [0, (SCREEN.h + 0.03) / 2, -0.03],
    top: SCREEN.h + 0.12,
    zoom: 1.6,
    az: 165,
    wall: "s",
    dur: 0.8,
    cue: "statsScreen",
    react: (p) => {
      tv.scale.setScalar(1 + 0.05 * arc(p));
    },
  });

  // Repaint it when the guest feed has something new. The book looks
  // after its own pages.
  let drawn = -1;
  idles.push(() => {
    if (guestFeed.version === drawn) {
      return;
    }
    drawn = guestFeed.version;
    screens.guestStats.draw(1);
  });
}
