import type { LiveName } from "../../live";
import type { Core } from "./context";

/** Live events: loaded the first time one plays or leaves a souvenir */
export function createLiveLoader(
  c: Core
): Pick<Core, "loadLive" | "showSouvenirs"> {
  const {
    o,
    mini,
    renderer,
    scene,
    room,
    mats,
    figs,
    screens,
    goal,
    view,
    camera,
    centre,
    wake,
    st,
  } = c;

  /* ---------- Live events ---------- */

  const loadLive = async () => {
    if (!st.live) {
      const made = (await import("../live-event")).createLiveEvents({
        scene,
        root: room.root,
        north: room.walls.find((w) => w.id === "n")?.node ?? room.root,
        mats,
        actors: room.actors,
        loose: () =>
          [...figs.figures.map((f) => f.node), figs.gold].filter(
            (node) => node.visible
          ),
        screens,
        holdCurtains: room.holdCurtains,
        goal,
        view,
        camera,
        centre,
        fit: () => st.fit,
        aspect: () => st.width / st.height,
        pixels: () => renderer.domElement.height,
        sky: () => st.sky,
        confetti: () => {
          st.partyAt = st.time;
        },
        onStep: (step, name) => o.onLive?.(step, name),
        onBeat: (beat, name) => o.onLiveBeat?.(beat, name),
      });
      st.live ??= made;
    }
    return st.live;
  };
  const showSouvenirs = (names: LiveName[]) => {
    if (mini || names.length === 0) {
      return;
    }
    loadLive()
      .then((l) => {
        if (!st.dead) {
          l.setSouvenirs(names);
          wake();
        }
      })
      .catch(() => undefined);
  };

  return { loadLive, showSouvenirs };
}
