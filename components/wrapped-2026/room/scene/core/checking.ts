import { DEG } from "@/lib/math";
import type { LiveName, LiveWhen } from "../../live";
import { queryParam } from "../../query";
import type { Figure } from "../figures/hides";
import { setOff } from "../holding";
import type { Core } from "./context";

/** The handles for checking the room from the console */
export function createChecking(c: Core): Pick<Core, "claimHandles"> {
  const { o, canvas, figs, goal, wake, aim, inSight, sightOnPage, st } = c;

  /* ---------- Checking ---------- */

  const debugging = queryParam("room-debug") !== null;

  /** Swings the camera to `azDeg` round and `elDeg` up, at `size`, and
      hands back its target to be put where it should look */
  const turnTo = (azDeg: number, elDeg: number, size: number) => {
    st.selected = null;
    goal.az = azDeg * DEG;
    goal.el = elDeg * DEG;
    goal.size = size;
    return goal.target;
  };
  /** Points the camera at any spot in the room */
  const pointAt = (
    x: number,
    y: number,
    z: number,
    azDeg: number,
    elDeg: number,
    size: number
  ) => {
    turnTo(azDeg, elDeg, size).set(x, y, z);
    wake();
  };

  // With ?room-debug in the address, a handle for pointing the camera at any
  // spot from the console, for checking the model and taking stills. The
  // room that is drawing claims it each frame, so a room React threw away in
  // development cannot keep it.
  // Never the miniature on the page: it would take the handle from the room.
  const debug =
    debugging && !o.mini
      ? {
          look(
            x: number,
            y: number,
            z: number,
            azDeg: number,
            elDeg = 31,
            size = 1.5
          ) {
            pointAt(x, y, z, azDeg, elDeg, size);
          },
          /** Hold a thing `p` of the way through its move, 0 to 1, for a
              still. `press` presses it first, for a thing that opens and
              shuts. */
          pose(id: string, p: number, press = false) {
            const actor = c.byId.get(id);
            if (press) {
              actor?.tap?.();
            }
            actor?.react?.(p, p * (actor?.dur ?? 0));
            wake();
          },
          /** Press a thing by name, as a click on it would */
          tap(id: string) {
            const actor = c.byId.get(id);
            if (!actor) {
              return;
            }
            actor.tap?.();
            c.room.secrets.press(id);
            setOff(actor, st.time);
            o.onPick?.(id, false, actor.cue?.());
            wake();
          },
          /** Shake the room, as a hard drag from side to side would */
          shake() {
            c.room.secrets.shake();
            wake();
          },
          /** Jump the room's clock on by some seconds, to get to a moment
              of a reaction or a secret without waiting for it */
          warp(seconds: number) {
            st.time += seconds;
            c.room.secrets.ahead += seconds;
            wake();
          },
          /** Every thing that can be pressed, by name */
          things() {
            return [...c.byId.keys()];
          },
          /** Where a thing's name tag sits, to point the camera at it */
          where(id: string) {
            return c.byId.get(id)?.anchor.toArray();
          },
          /** Jump to a moment of the live event that is playing, in seconds */
          liveSeek(seconds: number, hold = false) {
            st.live?.seek(seconds, st.time, hold);
          },
          /** Start a live event by name, whatever has played already */
          livePlay(name: LiveName, when?: LiveWhen) {
            c.loadLive()
              .then((live) => {
                if (!live.active()) {
                  live.start(name, st.time, when);
                  wake();
                }
              })
              .catch(() => undefined);
          },
        }
      : undefined;

  // With ?figures=all, a handle for checking the spots from the console,
  // claimed the same way
  let checker: object | undefined;
  if ((o.figuresReveal || debugging) && !o.mini) {
    const where = (f: Figure) => ({
      id: f.id,
      ...sightOnPage(f, canvas.getBoundingClientRect()),
      seen: inSight(f),
    });
    checker = {
      spots: () => figs.figures.map(where),
      look(id: string, azDeg: number, elDeg = 31, size = 1) {
        const f = figs.figures.find((x) => x.id === id);
        const node = id === "gold" ? figs.gold : f?.node;
        if (!node) {
          return;
        }
        node.getWorldPosition(aim);
        turnTo(azDeg, elDeg, size)
          .copy(aim)
          .setY(aim.y + 0.06);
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
        pointAt(x, y, z, azDeg, elDeg, size);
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
