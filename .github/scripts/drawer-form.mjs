// The drawer with a form to type in, and the search. drawer-check.mjs runs this.

import {
  appears,
  CARD,
  check,
  drag,
  inside,
  isFull,
  isHalf,
  middleOf,
  open,
  pause,
  say,
  settle,
  shot,
  tap,
} from "./drawer-touch.mjs";
import { wholeTrip } from "./drawer-trip.mjs";

export async function form() {
  const tools = await open("/ui/guestbook");
  const { page } = tools;
  const sign = page.getByRole("button", { name: "Sign the guestbook" }).first();
  const begin = () => tap(tools, sign);
  await begin();
  let at = await appears(page);
  check("form: opens at about half", isHalf(at), say(at));
  check(
    "form: its button is on the screen at half",
    at?.footer?.bottom <= at?.bottom && inside(at),
    `button ${JSON.stringify(at?.footer)}, ${say(at)}`
  );
  await shot(page, "form-half");

  const pad = page.locator(`${CARD} [data-vaul-no-drag]`).first();
  const ink = await middleOf(pad);
  await drag(
    tools,
    { x: ink.x - 60, y: ink.y - 15 },
    { x: ink.x + 60, y: ink.y + 25 },
    400
  );
  const now = await settle(page);
  check(
    "form: drawing does not move the drawer",
    now?.top === at?.top,
    `${at?.top} to ${now?.top}`
  );

  await tap(tools, at.handle);
  at = await settle(page);
  check(
    "form: its button is on the screen at full",
    isFull(at) && at.footer.bottom <= at.bottom && inside(at),
    `button ${JSON.stringify(at?.footer)}, ${say(at)}`
  );
  await shot(page, "form-full");
  await pause(600);
  await tap(tools, at.handle);
  await settle(page);
  await pause(600);

  const field = page.locator(`${CARD} input`).first();
  await tap(tools, field);
  at = await settle(page);
  check(
    "form: typing in a field makes it full",
    isFull(at) && at.focus === "INPUT",
    `${say(at)}, focus ${at?.focus}`
  );
  await page.keyboard.type("A visitor");
  await shot(page, "form-focused");

  // No real keyboard shows in a test browser. This makes the part of the
  // screen that can be seen as small as an open keyboard leaves it.
  await page.evaluate(() => {
    const seen = window.visualViewport;
    Object.defineProperty(seen, "height", {
      configurable: true,
      get: () => 510,
    });
    seen.dispatchEvent(new Event("resize"));
  });
  at = await settle(page);
  check(
    "form: stays above a keyboard (made up, 334px)",
    at && at.bottom <= 510 && at.top > 0 && at.footer.bottom <= at.bottom,
    `${say(at)}, button ${JSON.stringify(at?.footer)}`
  );
  await page.evaluate(() => {
    delete window.visualViewport.height;
    window.visualViewport.dispatchEvent(new Event("resize"));
  });
  at = await settle(page);
  check("form: comes back down after it", inside(at), say(at));
  await tools.context.close();

  const search = await open("/");
  await wholeTrip(search, "search", async () =>
    tap(
      search,
      await middleOf(
        search.page.getByRole("button", { name: /^Search/ }).first()
      )
    )
  );
  await tap(
    search,
    await middleOf(search.page.getByRole("button", { name: /^Search/ }).first())
  );
  at = await settle(search.page);
  await tap(
    search,
    await middleOf(search.page.locator(`${CARD} input`).first())
  );
  at = await settle(search.page);
  check("search: typing makes it full", isFull(at), say(at));
  await search.page.keyboard.type("blog");
  await settle(search.page);
  await shot(search.page, "search-typing");
  await search.context.close();
}
