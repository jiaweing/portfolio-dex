import { screen, type Type } from "../scene/screens/canvas";

/* Stands in for the site's guestbook pages and its screen of everyone's
   numbers. Neither is shown in this room (guest-corner.ts); the screen is
   kept as a blank picture because the room's lights-off pass lists it. */

export function createGuestScreens(_type: Type) {
  const guestStats = screen(16, 10, () => undefined);
  const guestBook = { dispose: () => undefined };
  return { guestBook, guestStats };
}
