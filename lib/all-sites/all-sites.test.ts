import { describe, expect, test } from "bun:test";
import { aggregate, answered, type SourceReads, select } from "./aggregate";
import { count } from "./format";
import { ownedProperties, pagePlace } from "./gsc";
import { countWithin, ReadKeeper } from "./keep";
import { cleanHost, isOwned, isShown } from "./owned";
import {
  chunk,
  daysBetween,
  earliestDay,
  isPreset,
  parseRange,
  pickDay,
  presetRange,
} from "./range";
import { addTop, emptyTop, tallyNumbers, topRows } from "./search-tally";

const NOW = new Date("2026-12-12T02:00:00+08:00");

describe("ranges", () => {
  test("presets end yesterday in Singapore", () => {
    expect(presetRange("7d", NOW)).toEqual({
      from: "2026-12-05",
      to: "2026-12-11",
    });
    expect(daysBetween("2026-11-14", "2026-12-11")).toBe(28);
    expect(parseRange(null, NOW)).toEqual({
      from: "2026-11-14",
      to: "2026-12-11",
    });
  });

  test("custom ranges are checked", () => {
    expect(parseRange("2026-10-01..2026-10-31", NOW)).toEqual({
      from: "2026-10-01",
      to: "2026-10-31",
    });
    expect(parseRange("2026-10-31..2026-10-01", NOW)).toBeNull();
    expect(parseRange("2026-12-01..2026-12-12", NOW)).toBeNull();
    expect(parseRange("2024-01-01..2026-12-01", NOW)).toBeNull();
    expect(parseRange("2026-02-30..2026-03-01", NOW)).toBeNull();
    expect(parseRange("1y", NOW)).toBeNull();
  });

  test("a range may not start before the oldest day the sources keep", () => {
    expect(earliestDay(NOW)).toBe("2025-08-13");
    expect(daysBetween("2025-08-13", "2026-12-11")).toBe(486);
    expect(parseRange("2025-08-13..2025-08-19", NOW)).toEqual({
      from: "2025-08-13",
      to: "2025-08-19",
    });
    expect(parseRange("2025-08-12..2025-08-19", NOW)).toBeNull();
    expect(parseRange("2019-01-01..2019-01-07", NOW)).toBeNull();
    expect(parseRange("0001-01-01..0001-01-02", NOW)).toBeNull();
  });

  test("two picks in the calendar make a range, in either order", () => {
    const whole = { from: "2026-10-01", to: "2026-10-31" };
    const first = pickDay(whole, "2026-11-20");
    expect(first).toEqual({ from: "2026-11-20", to: "" });
    expect(parseRange(`${first.from}..${first.to}`, NOW)).toBeNull();
    expect(pickDay(first, "2026-11-25")).toEqual({
      from: "2026-11-20",
      to: "2026-11-25",
    });
    expect(pickDay(first, "2026-11-10")).toEqual({
      from: "2026-11-10",
      to: "2026-11-20",
    });
    expect(pickDay(first, "2026-11-20")).toEqual({
      from: "2026-11-20",
      to: "2026-11-20",
    });
    expect(pickDay({ from: "", to: "2026-11-25" }, "2026-11-20")).toEqual({
      from: "2026-11-20",
      to: "2026-11-25",
    });
  });

  test("presets are told apart from custom ranges", () => {
    expect(isPreset(null)).toBe(true);
    expect(isPreset("90d")).toBe(true);
    expect(isPreset("2026-10-01..2026-10-31")).toBe(false);
  });

  test("chunks cover the range without overlap", () => {
    const parts = chunk({ from: "2026-01-01", to: "2026-06-30" }, 90);
    expect(parts).toEqual([
      { from: "2026-01-01", to: "2026-03-31" },
      { from: "2026-04-01", to: "2026-06-29" },
      { from: "2026-06-30", to: "2026-06-30" },
    ]);
  });
});

describe("owned sites", () => {
  test("hosts are cleaned and matched to owned domains", () => {
    expect(cleanHost("WWW.Jiaweing.com.")).toBe("jiaweing.com");
    expect(cleanHost("not a host")).toBeNull();
    expect(isOwned("ce.jiaweing.com")).toBe(true);
    expect(isOwned("ryuhq.com")).toBe(false);
    expect(isOwned("notjiaweing.com")).toBe(false);
  });

  test("only hosts on the list are shown", () => {
    expect(isShown("jiaweing.com")).toBe(true);
    expect(isShown("mc.jiaweing.com")).toBe(true);
    expect(isShown("lioutchengen.com")).toBe(true);
    expect(isShown("staging.decosmic.com")).toBe(false);
    expect(isShown("maintenance.decosmic.com")).toBe(false);
    expect(isShown("admin.jiaweing.com")).toBe(false);
    expect(isShown("__proto__")).toBe(false);
  });

  test("search pages lose their query string and stay in the property", () => {
    const domain = {
      url: "sc-domain:jiaweing.com",
      host: "jiaweing.com",
      domain: true,
    };
    expect(
      pagePlace("https://ce.jiaweing.com/a/b?token=x#top", domain)
    ).toEqual({ host: "ce.jiaweing.com", key: "https://ce.jiaweing.com/a/b" });
    expect(pagePlace("https://evil.example/a", domain)).toBeNull();
    const prefix = {
      url: "https://hype.titan.tf/",
      host: "hype.titan.tf",
      domain: false,
    };
    expect(pagePlace("https://titan.tf/", prefix)).toBeNull();
    expect(pagePlace("not a url", prefix)).toBeNull();
  });

  test("a URL-prefix property inside a domain property is dropped", () => {
    expect(
      ownedProperties([
        "sc-domain:jiaweing.com",
        "https://jiaweing.com/",
        "https://ce.jiaweing.com/",
        "https://hype.titan.tf/",
        "sc-domain:ryuhq.com",
      ])
    ).toEqual([
      { url: "sc-domain:jiaweing.com", host: "jiaweing.com", domain: true },
      { url: "https://hype.titan.tf/", host: "hype.titan.tf", domain: false },
    ]);
  });
});

describe("search tally", () => {
  test("position is weighted by impressions", () => {
    const t = emptyTop();
    addTop(t, "a", { clicks: 10, impressions: 100, position: 2 });
    addTop(t, "b", { clicks: 5, impressions: 300, position: 10 });
    addTop(t, "a", { clicks: 2, impressions: 100, position: 4 });
    const n = tallyNumbers(t);
    expect(n.clicks).toBe(17);
    expect(n.impressions).toBe(500);
    expect(n.ctr).toBeCloseTo(0.034);
    expect(n.position).toBeCloseTo(7.2);
    expect(topRows(t, 1)).toEqual([
      { key: "a", clicks: 12, impressions: 200, position: 3 },
    ]);
  });
});

const days = (entries: [string, number][]) => new Map(entries);

function reads(): SourceReads {
  return {
    plausible: new Map([
      [
        "jiaweing.com",
        {
          totals: { visitors: 900, visits: 1000, pageviews: 1500 },
          days: days([
            ["2026-12-10", 400],
            ["2026-12-11", 500],
          ]),
        },
      ],
      [
        "ce.jiaweing.com",
        {
          totals: { visitors: 50, visits: 60, pageviews: 90 },
          days: days([["2026-12-11", 50]]),
        },
      ],
    ]),
    cloudflare: {
      sites: new Map([
        [
          "jiaweing.com",
          {
            totals: { visits: 700, pageviews: 1200 },
            days: days([
              ["2026-12-10", 300],
              ["2026-12-11", 400],
            ]),
          },
        ],
      ]),
      zones: [
        {
          zone: "jiaweing.com",
          requests: 100_000,
          cachedRequests: 60_000,
          bytes: 5e9,
        },
      ],
    },
    gsc: {
      sites: new Map([
        [
          "jiaweing.com",
          {
            totals: { clicks: 40, impressions: 2000, ctr: 0.02, position: 9 },
            days: days([["2026-12-10", 40]]),
            queries: [
              { key: "jia wei", clicks: 30, impressions: 60, position: 1.2 },
            ],
            pages: [],
          },
        ],
      ]),
      totals: { clicks: 40, impressions: 2000, ctr: 0.02, position: 9 },
      days: days([["2026-12-10", 40]]),
      queries: [{ key: "jia wei", clicks: 30, impressions: 60, position: 1.2 }],
      pages: [],
      to: "2026-12-10",
    },
  };
}

const RANGE = { from: "2026-12-10", to: "2026-12-11" };

describe("aggregate", () => {
  test("sources stay apart and totals are per source", () => {
    const full = aggregate(RANGE, reads(), "2026-12-12T00:00:00Z");
    expect(full.base.sources).toEqual(["plausible", "cloudflare", "gsc"]);
    expect(full.base.totals.plausible).toEqual({
      visitors: 950,
      visits: 1060,
      pageviews: 1590,
    });
    expect(full.base.totals.cloudflare).toEqual({
      visits: 700,
      pageviews: 1200,
    });
    expect(full.base.totals.gsc?.clicks).toBe(40);
    expect(full.base.totals.zones?.requests).toBe(100_000);
    expect(full.base.sites.map((s) => s.host)).toEqual([
      "jiaweing.com",
      "ce.jiaweing.com",
    ]);
    expect(full.base.sites[1]).toEqual({
      host: "ce.jiaweing.com",
      plausible: { visitors: 50, visits: 60, pageviews: 90 },
    });
  });

  test("the trend leaves out days a source does not cover", () => {
    const full = aggregate(RANGE, reads(), "x");
    expect(full.days).toEqual([
      { date: "2026-12-10", plausible: 400, cloudflare: 300, gsc: 40 },
      { date: "2026-12-11", plausible: 550, cloudflare: 400 },
    ]);
    expect(full.base.coverage).toEqual({ gscTo: "2026-12-10" });
    expect(full.siteDays["ce.jiaweing.com"]).toEqual([
      { date: "2026-12-10", plausible: 0 },
      { date: "2026-12-11", plausible: 50 },
    ]);
  });

  test("a source with no keys or no numbers is left out", () => {
    const r = reads();
    r.gsc = null;
    r.cloudflare = { sites: new Map(), zones: [] };
    expect(answered(r)).toEqual(["plausible"]);
    const full = aggregate(RANGE, r, "x");
    expect(full.base.totals.gsc).toBeUndefined();
    expect(full.base.totals.cloudflare).toBeUndefined();
    expect(full.search).toBeUndefined();
    expect(full.days[0]).toEqual({ date: "2026-12-10", plausible: 400 });
  });

  test("hosts off the list never reach the view", () => {
    const r = reads();
    r.cloudflare?.sites.set("staging.decosmic.com", {
      totals: { visits: 10, pageviews: 10 },
      days: days([["2026-12-11", 10]]),
    });
    const full = aggregate(RANGE, r, "x");
    expect(full.base.sites.map((s) => s.host)).not.toContain(
      "staging.decosmic.com"
    );
    expect(Object.hasOwn(full.siteDays, "staging.decosmic.com")).toBe(false);
  });

  test("select picks one site, and ignores unknown names", () => {
    const full = aggregate(RANGE, reads(), "x");
    const one = select(full, "jiaweing.com");
    expect(one.site).toBe("jiaweing.com");
    expect(one.search?.queries[0]?.key).toBe("jia wei");
    expect(select(full, "evil.example").site).toBeUndefined();
    const proto = select(full, "__proto__");
    expect(proto.site).toBeUndefined();
    expect(Array.isArray(proto.days)).toBe(true);
    expect(select(full, null).days).toBe(full.days);
  });
});

test("counts in thousands and millions", () => {
  expect(count(940)).toBe("940");
  expect(count(11_770)).toBe("11.8k");
  expect(count(999_960)).toBe("1M");
  expect(count(7_075_635)).toBe("7.1M");
  expect(count(42_090_130)).toBe("42.1M");
});

describe("kept reads", () => {
  test("a kept read is served until its time, then only as a fallback", () => {
    const keeper = new ReadKeeper<string>(4);
    keeper.keep("a", "failed read", 300_000, 0);
    expect(keeper.fresh("a", 299_999)).toBe("failed read");
    expect(keeper.fresh("a", 300_000)).toBeUndefined();
    expect(keeper.last("a")).toBe("failed read");
  });

  test("the keeper holds a bounded number of ranges", () => {
    const keeper = new ReadKeeper<number>(3);
    for (let i = 0; i < 100; i++) {
      keeper.keep(`r${i}`, i, 60_000, 0);
    }
    expect(keeper.size).toBe(3);
    expect(keeper.last("r0")).toBeUndefined();
    expect(keeper.last("r99")).toBe(99);
  });

  test("callers asking for the same range at once share one read", async () => {
    const keeper = new ReadKeeper<number>(4);
    let reads = 0;
    const read = async () => {
      reads++;
      await new Promise((done) => setTimeout(done, 5));
      return 7;
    };
    const answers = await Promise.all([
      keeper.share("a", read),
      keeper.share("a", read),
      keeper.share("a", read),
    ]);
    expect(answers).toEqual([7, 7, 7]);
    expect(reads).toBe(1);
    await keeper.share("a", read);
    expect(reads).toBe(2);
  });

  test("the fallback counter stops at its limit until the window ends", () => {
    const counters = new Map<string, { count: number; until: number }>();
    const limit = { max: 2, windowSeconds: 60 };
    expect(countWithin(counters, "k", limit, 0)).toBe(true);
    expect(countWithin(counters, "k", limit, 1)).toBe(true);
    expect(countWithin(counters, "k", limit, 2)).toBe(false);
    expect(countWithin(counters, "k", limit, 60_000)).toBe(true);
  });
});
