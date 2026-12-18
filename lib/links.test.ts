import { expect, test } from "bun:test";
import { isOwnSite, isThirdParty, linkTarget } from "./links";

test("our own sites open in the same tab", () => {
  for (const href of [
    "https://amajor.ai",
    "https://backstage.amajor.ai/download",
    "https://alchemy.titan.tf",
    "https://alchemy-docs.titan.tf/docs?x=1",
    "https://jiaweing.com",
    "https://ryuhq.com#pricing",
    "https://app.updatenight.com/brand",
    "https://renown.tf/play",
    "https://supply.tf",
    "http://Supply.tf",
    "https://decosmic.com",
    "http://base07.com",
    "https://ground.j14.workers.dev",
    "https://jiaweing.github.io/communimap-showcase/",
    "https://grub-app.vercel.app",
  ]) {
    expect(isOwnSite(href)).toBe(true);
    expect(linkTarget(href)).toEqual({});
  }
});

test("third-party links open in a new tab", () => {
  for (const href of [
    "https://github.com/jiaweing",
    "https://x.com/jiaweihq",
    "https://www.notion.so/page",
    "https://amajor.ai.example.com",
    "https://notamajor.ai",
    "https://someone.workers.dev",
    "https://other-app.vercel.app",
  ]) {
    expect(isOwnSite(href)).toBe(false);
    expect(linkTarget(href)).toEqual({
      rel: "noopener noreferrer",
      target: "_blank",
    });
  }
});

test("relative links and mail links are not third party", () => {
  expect(isThirdParty("/about")).toBe(false);
  expect(isThirdParty("#faq")).toBe(false);
  expect(isThirdParty("mailto:hey@jiaweing.com")).toBe(false);
});
