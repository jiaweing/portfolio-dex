import type { LiveName } from "../../live";
import type { Figure } from "../figures";
import type { Core } from "./context";
import { DEG } from "./util";

/** The handles for checking the room from the console */
export function createChecking(c: Core): Pick<Core, "claimHandles"> {
  const { o, canvas, figs, camera, goal, wake, spot, aim, inSight, st } = c;

  /* ---------- Checking ---------- */

  // With ?room-debug in the address, a handle for pointing the camera at any
  // spot from the console, for checking the model and taking stills. The
  // room that is drawing claims it each frame, so a room React threw away in
  // development cannot keep it.
  // Never the miniature on the page: it would take the handle from the room.
  const debug =
    !o.mini && new URLSearchParams(window.location.search).has("room-debug")
      ? {
          look(
            x: number,
            y: number,
            z: number,
            azDeg: number,
            elDeg = 31,
            size = 1.5
          ) {
            st.selected = null;
            goal.az = azDeg * DEG;
            goal.el = elDeg * DEG;
            goal.size = size;
            goal.target.set(x, y, z);
            wake();
          },
          /** Jump to a moment of the live event that is playing, in seconds */
          liveSeek(seconds: number) {
            st.live?.seek(seconds, st.time);
          },
          /** Start a live event by name, whatever has played already */
          livePlay(name: LiveName) {
            c.loadLive()
              .then((live) => {
                if (!live.active()) {
                  live.start(name, st.time);
                  wake();
                }
              })
              .catch(() => undefined);
          },
        }
      : undefined;

  // With ?figures=all, a handle for checking the spots from the console. The
  // room that is drawing claims it each frame, so a room React threw away in
  // development cannot keep it.
  let checker: object | undefined;
  if (
    (o.figuresReveal ||
      new URLSearchParams(window.location.search).has("room-debug")) &&
    !o.mini
  ) {
    const where = (f: Figure) => {
      const box = canvas.getBoundingClientRect();
      spot.copy(f.sights[0]);
      f.node.localToWorld(spot).project(camera);
      return {
        id: f.id,
        x: box.left + (spot.x * 0.5 + 0.5) * box.width,
        y: box.top + (-spot.y * 0.5 + 0.5) * box.height,
        seen: inSight(f),
      };
    };
    checker = {
      spots: () => figs.figures.map(where),
      look(id: string, azDeg: number, elDeg = 31, size = 1) {
        const f = figs.figures.find((x) => x.id === id);
        const node = id === "gold" ? figs.gold : f?.node;
        if (!node) {
          return;
        }
        node.getWorldPosition(aim);
        st.selected = null;
        goal.az = azDeg * DEG;
        goal.el = elDeg * DEG;
        goal.size = size;
        goal.target.copy(aim).setY(aim.y + 0.06);
        wake();
      },
      /** Points the camera at any spot in the room */
      point(
        x: number,
        y: number,
        z: number,
        azDeg: number,
        elDeg = 31,
        size = 1
      ) {
        st.selected = null;
        goal.az = azDeg * DEG;
        goal.el = elDeg * DEG;
        goal.size = size;
        goal.target.set(x, y, z);
        wake();
      },
      /** Stands a figure somewhere else, to photograph the model in the open */
      move(id: string, x: number, y: number, z: number, turn = 0) {
        const node = figs.figures.find((f) => f.id === id)?.node;
        if (node) {
          node.position.set(x, y, z);
          node.rotation.y = turn;
          node.updateMatrix();
          node.updateMatrixWorld(true);
          wake();
        }
      },
    };
  }

  /** The room that is drawing owns the checking handles */
  const claimHandles = () => {
    if (checker || debug) {
      Object.assign(window, {
        ...(checker ? { u26Figures: checker } : {}),
        ...(debug ? { u26Room: debug } : {}),
      });
    }
  };

  return { claimHandles };
}
