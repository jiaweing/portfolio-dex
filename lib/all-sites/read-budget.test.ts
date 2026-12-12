import { afterEach, describe, expect, test } from "bun:test";
import { readAll, StatsBusyError } from "./index";
import {
  CUSTOM_UPSTREAM_BUDGET,
  CUSTOM_UPSTREAM_KEY,
  countWithin,
  takeUpstreamRead,
  UPSTREAM_BUDGET,
  UPSTREAM_KEY,
  type Within,
} from "./keep";

/** A budget counted in memory at a fixed time, like the no-database path */
function memoryBudget() {
  const counters = new Map<string, { count: number; until: number }>();
  const within: Within = async (key, limit) =>
    countWithin(counters, key, limit, 0);
  return { counters, within };
}

async function takeMany(n: number, preset: boolean, within: Within) {
  const answers: boolean[] = [];
  for (let i = 0; i < n; i++) {
    answers.push(await takeUpstreamRead(preset, within));
  }
  return answers;
}

describe("upstream read budget", () => {
  test("is 20 reads an hour, 12 of them open to custom ranges", () => {
    expect(UPSTREAM_BUDGET).toEqual({ max: 20, windowSeconds: 3600 });
    expect(CUSTOM_UPSTREAM_BUDGET).toEqual({ max: 12, windowSeconds: 3600 });
  });

  test("custom ranges stop at 12 and presets still get the other 8", async () => {
    const { within } = memoryBudget();
    const custom = await takeMany(15, false, within);
    expect(custom.filter(Boolean)).toHaveLength(12);
    expect(custom.slice(12)).toEqual([false, false, false]);
    const presets = await takeMany(9, true, within);
    expect(presets.slice(0, 8)).toEqual(Array(8).fill(true));
    expect(presets[8]).toBe(false);
  });

  test("presets alone may use the whole budget", async () => {
    const { within } = memoryBudget();
    const presets = await takeMany(21, true, within);
    expect(presets.filter(Boolean)).toHaveLength(20);
    expect(presets[20]).toBe(false);
  });

  test("custom ranges get nothing once presets used the budget", async () => {
    const { within } = memoryBudget();
    await takeMany(20, true, within);
    expect(await takeUpstreamRead(false, within)).toBe(false);
  });

  test("a refused custom read does not spend the shared budget", async () => {
    const { counters, within } = memoryBudget();
    await takeMany(14, false, within);
    expect(counters.get(UPSTREAM_KEY)?.count).toBe(12);
    expect(counters.get(CUSTOM_UPSTREAM_KEY)?.count).toBe(14);
  });
});

describe("readAll over budget", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  test("throws StatsBusyError before asking any source", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls++;
      throw new Error("no network in tests");
    }) as unknown as typeof fetch;
    const asked: boolean[] = [];
    const refuse = async (preset: boolean) => {
      asked.push(preset);
      return false;
    };
    const range = { from: "2026-12-01", to: "2026-12-07" };
    await expect(readAll(range, false, refuse)).rejects.toBeInstanceOf(
      StatsBusyError
    );
    await expect(readAll(range, true, refuse)).rejects.toBeInstanceOf(
      StatsBusyError
    );
    expect(asked).toEqual([false, true]);
    expect(calls).toBe(0);
  });
});
