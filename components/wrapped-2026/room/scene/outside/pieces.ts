/* The lists of pieces a view outside is built of, and the estate helpers
   that place them in front of one opening. */

import { Matrix4, Quaternion, Vector3 } from "three";
import type { V3 } from "../kit";
import {
  type Estate,
  HOME_A_SOFT,
  HOME_K,
  K_LOW,
  type Opening,
  type Piece,
  type Place,
} from "./common";
import type { EstateTone } from "./look";

/** Everything one opening shows: boxes and balls, two draw calls */
export interface Pieces {
  boxes: Piece[];
  balls: Piece[];
}

export function createPieces(): Pieces {
  return { boxes: [], balls: [] };
}

const turn = new Quaternion();
const size = new Vector3();
const place = new Vector3();

/** An estate seen through `win`, placing its pieces into `into`. With
    `shift` set, everything it places is moved by that much. */
export function createEstate(
  into: Pieces,
  win: Opening,
  o: { festive: boolean; lite: boolean; shift?: V3 }
): Estate {
  const shift: V3 = o.shift ?? [0, 0, 0];
  const left = win.x - win.w / 2;
  const sill = win.y - win.h / 2;
  const put =
    (list: Piece[]): Place =>
    (at, dims, tone: EstateTone, haze = 0, more = {}) => {
      const piece: Piece = {
        m: new Matrix4().compose(
          place.set(at[0] + shift[0], at[1] + shift[1], at[2] + shift[2]),
          turn,
          size.set(dims[0], dims[1], dims[2])
        ),
        tone,
        haze,
        ...more,
      };
      list.push(piece);
      return piece;
    };
  return {
    festive: o.festive,
    lite: o.lite,
    win,
    shift,
    left,
    right: win.x + win.w / 2,
    sill,
    head: win.y + win.h / 2,
    /** Where something `d` metres back must stand to show `u` across the
        glass and at height `v` from the home view */
    X: (u, d) => left + u + HOME_A_SOFT * d,
    Y: (v, d) => v - HOME_K * d,
    /** The lowest height the camera can ever see at `d` metres back */
    floorAt: (d) => sill - K_LOW * d - 0.12,
    /** A box by its middle */
    box: put(into.boxes),
    /** A ball by its middle and its three radii */
    ball: put(into.balls),
  };
}
