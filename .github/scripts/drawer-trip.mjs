// Takes one drawer through all its heights. Used by the drawer checks.

import {
  appears,
  check,
  drag,
  inside,
  isFull,
  isHalf,
  look,
  pause,
  say,
  settle,
  shot,
  tap,
} from "./drawer-touch.mjs";

/** Half, full, scrolling, half, closed: the same for every long drawer */
export async function wholeTrip(tools, name, begin) {
  const { page } = tools;
  await begin();
  let at = await appears(page);
  check(`${name}: opens at about half`, isHalf(at) && inside(at), say(at));
  check(`${name}: starts at its first line`, at?.scroll === 0, at?.scroll);
  await shot(page, `${name}-half`);
  if (!at) {
    return;
  }

  await tap(tools, at.handle);
  at = await settle(page);
  check(`${name}: a tap on the handle makes it full`, isFull(at), say(at));
  await pause(600);
  await tap(tools, at.handle);
  at = await settle(page);
  check(`${name}: another tap makes it half`, isHalf(at), say(at));
  await pause(600);

  const x = 195;
  let finger = await drag(tools, { x, y: 740 }, { x, y: 390 }, 700);
  at = await settle(page);
  check(
    `${name}: a pull up makes it full`,
    isFull(at),
    `${say(at)}; ${finger}`
  );
  check(`${name}: the pull did not scroll it`, at?.scroll === 0, at?.scroll);
  check(`${name}: its end is on the screen`, inside(at), say(at));
  await shot(page, `${name}-full`);
  await pause(600);

  const room = at?.room ?? 0;
  if (room > 60) {
    finger = await drag(tools, { x, y: 700 }, { x, y: 350 }, 500);
    await pause(700);
    at = await settle(page);
    check(
      `${name}: at full height the content scrolls`,
      isFull(at) && at.scroll > 40,
      `${say(at)}; ${finger}`
    );
    const before = at?.scroll ?? 0;
    finger = await drag(tools, { x, y: 400 }, { x, y: 440 }, 300, 100);
    at = await settle(page);
    check(
      `${name}: pulling down inside the list scrolls back, not the drawer`,
      isFull(at) && at.scroll < before,
      `${before} to ${say(at)}; ${finger}`
    );
    for (let i = 0; i < 8 && (await look(page))?.scroll > 0; i++) {
      await drag(tools, { x, y: 300 }, { x, y: 700 }, 250);
      await pause(900);
    }
    at = await settle(page);
    check(
      `${name}: scrolling to the top leaves it full`,
      isFull(at) && at.scroll === 0,
      say(at)
    );
  }
  finger = await drag(tools, { x, y: 300 }, { x, y: 620 }, 600);
  at = await settle(page);
  check(
    `${name}: a pull down at the top makes it half`,
    isHalf(at),
    `${say(at)}; ${finger}`
  );
  await pause(600);
  finger = await drag(tools, { x, y: 560 }, { x, y: 790 }, 450);
  await pause(900);
  at = await settle(page);
  check(
    `${name}: another pull closes it`,
    at === null,
    `${say(at)}; ${finger}`
  );
}

export async function closesSlowly(tools, name, begin) {
  await begin();
  let at = await appears(tools.page);
  const finger = await drag(
    tools,
    { x: 195, y: at.handle.y },
    { x: 195, y: at.handle.y + 190 },
    1500,
    200
  );
  await pause(900);
  at = await settle(tools.page);
  check(
    `${name}: a slow pull closes it too`,
    at === null,
    `${say(at)}; ${finger}`
  );
}
