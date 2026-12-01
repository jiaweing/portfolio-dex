import { guestFeed } from "../../guest-feed";
import { box, INK, oklch } from "../kit";
import { arc } from "../motion";
import { C, D, type Kit } from "./base";
import { group, part, picture } from "./util";

/* The corner for visitors, by the door, between the ALEX units and the
   door frame: the guestbook lying open on a lectern, and over it a small
   screen with the room's global numbers. The book shows the newest
   signatures off the guestbook wall and the screen shows everyone's
   numbers; both repaint whenever the guest feed brings in something new. */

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

  // The book, open: a cover a little bigger than the pages, the two page
  // blocks, and the spread itself laid over them
  const book = group(desk, [0, 0.03, -0.01], true);
  box(book, oklch(0.42, 0.11, 18), [0.47, 0.012, 0.31], [0, 0, 0], {
    r: 0.004,
  });
  for (const side of [-1, 1]) {
    box(book, C.trim, [0.222, 0.016, 0.29], [side * 0.112, 0.012, 0], {
      r: 0.006,
    });
  }
  const spread = picture(
    book,
    screens.guestBook.tex,
    0.44,
    0.275,
    [0, 0.0295, 0],
    0,
    false,
    0.006
  );
  spread.rotation.x = -Math.PI / 2;
  // A ribbon to keep the place
  box(book, INK.pink, [0.016, 0.002, 0.2], [0.02, 0.03, 0.2]);

  add("guestbook", lectern, {
    collect: false,
    hit: [0.56, 1.2, 0.46],
    hitAt: [0, 0.6, 0],
    top: 1.26,
    zoom: 1.9,
    az: 150,
    // It stands on the floor: it does not float up under the pointer
    fixed: true,
    dur: 0.9,
    cue: "page",
    react: (p) => {
      // The book lifts off the lectern a touch, as if it was just opened
      book.position.y = 0.03 + 0.03 * arc(p);
      book.rotation.z = 0.05 * arc(part(p, 0.1, 0.9));
    },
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

  // Repaint both when the guest feed has something new
  let drawn = -1;
  idles.push(() => {
    if (guestFeed.version === drawn) {
      return;
    }
    drawn = guestFeed.version;
    screens.guestBook.draw(1);
    screens.guestStats.draw(1);
  });
}
