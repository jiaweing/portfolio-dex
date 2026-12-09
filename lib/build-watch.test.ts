import { afterEach, beforeEach, describe, expect, jest, test } from "bun:test";

import {
  type BuildWatch,
  CHECK_EVERY_MS,
  IDLE_MS,
  JUST_LOADED_MS,
  RETRY_MS,
  watchBuild,
} from "./build-watch";
import { memoryMarks } from "./test-marks";

// The build check with fake timers: a page of build "a", and a site that
// answers /version.json with `deployed`.

let clock: number;
let deployed: unknown;
let asked: number;
let reloads: number;
let state: {
  editing: boolean;
  held: boolean;
  hidden: boolean;
  unsaved: boolean;
};
let marks: ReturnType<typeof memoryMarks>;
let watching: BuildWatch | null;

/** Moves the clock and the timers on together. */
async function advance(ms: number) {
  clock += ms;
  jest.advanceTimersByTime(ms);
  // Lets the answer of /version.json arrive: a few turns of the promise queue.
  await Array.from({ length: 5 }).reduce<Promise<void>>(
    (turn) => turn.then(() => undefined),
    Promise.resolve()
  );
}

function start(hadWorker = false): BuildWatch {
  watching = watchBuild(
    {
      build: "a",
      deployed: () => {
        asked += 1;
        return deployed instanceof Error
          ? Promise.reject(deployed)
          : Promise.resolve(deployed);
      },
      editing: () => state.editing,
      held: () => state.held,
      hidden: () => state.hidden,
      marks,
      now: () => clock,
      reload: () => {
        reloads += 1;
      },
      unsaved: () => state.unsaved,
    },
    hadWorker
  );
  return watching;
}

beforeEach(() => {
  jest.useFakeTimers();
  clock = 1_000_000;
  deployed = { build: "a" };
  asked = 0;
  reloads = 0;
  state = { editing: false, held: false, hidden: false, unsaved: false };
  marks = memoryMarks();
  watching = null;
});

afterEach(() => {
  watching?.stop();
  jest.useRealTimers();
});

describe("asking which build is deployed", () => {
  test("once at the start, then every few minutes", async () => {
    start();
    await advance(0);
    expect(asked).toBe(1);
    await advance(CHECK_EVERY_MS);
    expect(asked).toBe(2);
    await advance(CHECK_EVERY_MS * 2);
    expect(asked).toBe(4);
    expect(CHECK_EVERY_MS).toBeLessThanOrEqual(5 * 60_000);
  });

  test("on focus and when the tab is shown (check)", async () => {
    const watch = start();
    await advance(0);
    await watch.check();
    await watch.check();
    expect(asked).toBe(3);
  });

  test("the same build, no answer or no network: nothing happens", async () => {
    const watch = start();
    await advance(IDLE_MS * 3);
    deployed = null;
    await watch.check();
    deployed = new Error("offline");
    await watch.check();
    await advance(CHECK_EVERY_MS);
    expect(reloads).toBe(0);
  });
});

describe("a new deploy", () => {
  test("a page just loaded, not touched yet, loads again at once", async () => {
    deployed = { build: "b" };
    start();
    await advance(0);
    expect(reloads).toBe(1);
    expect(marks.keys()).toEqual(["site-reload:deploy:b"]);
  });

  test("an open tab left alone loads again by itself at the next check", async () => {
    const watch = start();
    await advance(JUST_LOADED_MS);
    watch.input();
    deployed = { build: "b" };
    await advance(CHECK_EVERY_MS);
    expect(asked).toBe(2);
    expect(reloads).toBe(1);
  });

  test("waits while the visitor is active, then goes when the tab is idle", async () => {
    const watch = start();
    await advance(JUST_LOADED_MS);
    watch.input();
    deployed = { build: "b" };
    await watch.check();
    expect(reloads).toBe(0);
    await advance(IDLE_MS / 2);
    watch.input();
    await advance(IDLE_MS - RETRY_MS);
    expect(reloads).toBe(0);
    await advance(RETRY_MS);
    expect(reloads).toBe(1);
  });

  test("goes on the next change of screen", async () => {
    const watch = start();
    await advance(JUST_LOADED_MS);
    watch.input();
    deployed = { build: "b" };
    await watch.check();
    expect(reloads).toBe(0);
    watch.navigated();
    expect(reloads).toBe(1);
  });

  test("goes when the tab is hidden", async () => {
    const watch = start();
    await advance(JUST_LOADED_MS);
    watch.input();
    deployed = { build: "b" };
    await watch.check();
    state.hidden = true;
    watch.hidden();
    expect(reloads).toBe(1);
  });

  test("never while typing, with typing not sent, or while held", async () => {
    const watch = start();
    deployed = { build: "b" };
    for (const busy of ["editing", "unsaved", "held"] as const) {
      state = { ...state, [busy]: true };
    }
    await advance(0);
    watch.navigated();
    state.hidden = true;
    watch.hidden();
    await advance(IDLE_MS * 10);
    expect(reloads).toBe(0);
    state.editing = false;
    await advance(RETRY_MS);
    expect(reloads).toBe(0);
    state.unsaved = false;
    await advance(RETRY_MS);
    expect(reloads).toBe(0);
    state.held = false;
    await advance(RETRY_MS);
    expect(reloads).toBe(1);
  });

  test("once per build: a page that comes back on the old build stays", async () => {
    deployed = { build: "b" };
    start();
    await advance(0);
    expect(reloads).toBe(1);
    watching?.stop();
    // The reload got the old page again (a proxy still on the old build).
    const again = start();
    await advance(0);
    await again.check();
    await advance(CHECK_EVERY_MS);
    expect(reloads).toBe(1);
    // A later deploy gets its own reload.
    deployed = { build: "c" };
    await again.check();
    await advance(IDLE_MS);
    expect(reloads).toBe(2);
  });
});

describe("a new service worker takes over", () => {
  test("a page an older worker controlled loads again, once", async () => {
    const watch = start(true);
    await advance(0);
    watch.workerChanged();
    expect(reloads).toBe(1);
    expect(marks.keys()).toEqual(["site-reload:new-worker:a"]);
    watch.workerChanged();
    await advance(IDLE_MS);
    expect(reloads).toBe(1);
  });

  test("the first install, with no worker before it, does not reload", async () => {
    const watch = start(false);
    await advance(0);
    watch.workerChanged();
    await advance(IDLE_MS * 2);
    expect(reloads).toBe(0);
    // A later deploy's worker replaces that first one: now it does.
    watch.workerChanged();
    await advance(RETRY_MS);
    expect(reloads).toBe(1);
  });

  test("waits for the same safe moment as a deploy", async () => {
    const watch = start(true);
    await advance(JUST_LOADED_MS);
    watch.input();
    state.editing = true;
    watch.workerChanged();
    await advance(IDLE_MS * 2);
    expect(reloads).toBe(0);
    state.editing = false;
    await advance(RETRY_MS);
    expect(reloads).toBe(1);
  });
});
