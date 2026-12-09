import { beforeEach, describe, expect, test } from "bun:test";

import {
  type GuardEvent,
  type GuardWindow,
  staleCodeGuardScript,
} from "./stale-code-guard";
import { memoryMarks } from "./test-marks";

// The guard as the page runs it: the text of the inline script, run against
// a window stood in for. Each "page load" runs the script again with the
// same sessionStorage, as a reload does.

const ORIGIN = "https://jiaweing.com";

let marks: ReturnType<typeof memoryMarks>;
let reloads: number;

/** One load of the page: runs the inline script, answers its listeners. */
function loadPage(build = "b1") {
  const listeners = new Map<string, (event: GuardEvent) => void>();
  const win: GuardWindow = {
    addEventListener: (type, listener) => {
      listeners.set(type, listener);
    },
    location: {
      origin: ORIGIN,
      reload: () => {
        reloads += 1;
      },
    },
    sessionStorage: marks,
  };
  new Function("window", staleCodeGuardScript(build))(win);
  return {
    error: (event: GuardEvent) => listeners.get("error")?.(event),
    rejection: (reason: unknown) =>
      listeners.get("unhandledrejection")?.({ reason }),
  };
}

const missingChunk: GuardEvent = {
  target: {
    src: `${ORIGIN}/_next/static/chunks/app/play/page-1a2b.js`,
    tagName: "SCRIPT",
  },
};

beforeEach(() => {
  marks = memoryMarks();
  reloads = 0;
});

describe("the stale-code guard", () => {
  test("a chunk that fails to load reloads once, then never loops", () => {
    loadPage().error(missingChunk);
    expect(reloads).toBe(1);
    expect(marks.keys()).toEqual(["site-reload:stale-code:b1"]);
    // The reload still misses the chunk: the page stays.
    const second = loadPage();
    second.error(missingChunk);
    second.error(missingChunk);
    expect(reloads).toBe(1);
  });

  test("a later build gets its own one reload", () => {
    loadPage("b1").error(missingChunk);
    loadPage("b2").error(missingChunk);
    loadPage("b2").error(missingChunk);
    expect(reloads).toBe(2);
  });

  test("a CSS chunk, a ChunkLoadError and a failed dynamic import", () => {
    loadPage("css").error({
      target: { href: `${ORIGIN}/_next/static/css/3c4d.css`, tagName: "LINK" },
    });
    const chunkError = new Error("Loading chunk 4821 failed.");
    chunkError.name = "ChunkLoadError";
    loadPage("chunk").rejection(chunkError);
    loadPage("import").rejection(
      new TypeError(
        `Failed to fetch dynamically imported module: ${ORIGIN}/_next/static/chunks/a.js`
      )
    );
    loadPage("message").error({
      message: "Uncaught ChunkLoadError: Loading chunk 7 failed",
    });
    expect(reloads).toBe(4);
  });

  test("leaves other failures alone", () => {
    const page = loadPage();
    page.error({
      target: { src: "https://data.amajor.ai/js/script.js", tagName: "SCRIPT" },
    });
    page.error({ target: { src: `${ORIGIN}/assets/a.png`, tagName: "IMG" } });
    page.error({
      error: new TypeError("x is undefined"),
      message: "x is undefined",
    });
    page.rejection(new Error("Failed to fetch"));
    expect(reloads).toBe(0);
  });

  test("storage that cannot be used allows no reload", () => {
    const win = {
      addEventListener: (_: string, listener: (event: GuardEvent) => void) => {
        listener(missingChunk);
      },
      location: {
        origin: ORIGIN,
        reload: () => {
          reloads += 1;
        },
      },
      get sessionStorage(): never {
        throw new Error("SecurityError");
      },
    };
    new Function("window", staleCodeGuardScript("b1"))(win);
    expect(reloads).toBe(0);
  });

  test("the build id cannot close the script tag", () => {
    const script = staleCodeGuardScript("</script><script>alert(1)//");
    expect(script).not.toContain("</script>");
  });
});
