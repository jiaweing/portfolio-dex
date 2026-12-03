import type { Kit } from "../scene/builders/base";

/* Stands in for the site's secrets (the knock, the dance, zero gravity, the
   coffee and the duck). None is built into this room. The room's clock is
   still handed on, for the wardrobe's wood, which keeps its own time. */

export function buildSecrets(k: Kit) {
  k.idles.push((time) => {
    k.secrets.time = time;
  });
}
