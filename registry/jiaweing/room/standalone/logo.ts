import type { Texture } from "three";

/* Stands in for the site's logo loader. The brand marks on the site's prize
   and shelf are its own; this room fetches nothing, and the things that
   would carry a logo are left plain, as they are when one fails to load. */

export const loadLogo = (_src: string) =>
  Promise.resolve<Texture | undefined>(undefined);
