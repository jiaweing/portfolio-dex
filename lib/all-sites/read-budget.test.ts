import { describe, expect, test } from "bun:test";
import {
  CUSTOM_UPSTREAM_BUDGET,
  CUSTOM_UPSTREAM_KEY,
  countWithin,
  StatsBusyError,
  takeUpstreamRead,
  UPSTREAM_BUDGET,
  UPSTREAM_KEY,
  type Within,
  withUpstreamRead,
} from "./keep";

/** A budget counted in memory at a fixed time, like the no-database path */
function memoryBudget() {
  const counters = new Map<string, { count: number; until: number }>();
  const within: Within = (key, limit) =>
    Promise.resolve(countWithin(counters, key, limit, 0));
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
    expect(presets.slice(0, 8)).toEqual(new Array(8).fill(true));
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

describe("readAll's budget gate", () => {
  test("over budget it throws StatsBusyError and asks no source", async () => {
    const asked: boolean[] = [];
    let reads = 0;
    const refuse = (preset: boolean) => {
      asked.push(preset);
      return Promise.resolve(false);
    };
    const read = () => {
      reads++;
      return Promise.resolve("numbers");
    };
    await expect(withUpstreamRead(false, refuse, read)).rejects.toBeInstanceOf(
      StatsBusyError
    );
    await expect(withUpstreamRead(true, refuse, read)).rejects.toBeInstanceOf(
      StatsBusyError
    );
    expect(asked).toEqual([false, true]);
    expect(reads).toBe(0);
  });

  test("within budget it reads once", async () => {
    let reads = 0;
    const read = () => {
      reads++;
      return Promise.resolve("numbers");
    };
    const grant = () => Promise.resolve(true);
    expect(await withUpstreamRead(false, grant, read)).toBe("numbers");
    expect(reads).toBe(1);
  });

  test("the 13th custom read of the hour is refused end to end", async () => {
    const { within } = memoryBudget();
    const take = (preset: boolean) => takeUpstreamRead(preset, within);
    let reads = 0;
    const read = () => {
      reads++;
      return Promise.resolve(reads);
    };
    for (let i = 0; i < 12; i++) {
      await withUpstreamRead(false, take, read);
    }
    await expect(withUpstreamRead(false, take, read)).rejects.toBeInstanceOf(
      StatsBusyError
    );
    expect(reads).toBe(12);
    expect(await withUpstreamRead(true, take, read)).toBe(13);
  });
});
