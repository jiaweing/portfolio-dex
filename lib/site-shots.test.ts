import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import path from "node:path";
import manifest from "@/data/site-shots.json";
import {
  galleryPhotos,
  type SiteShotManifest,
  siteCoverOf,
  sitePhotosOf,
  siteShotOf,
} from "./site-shots";

const { shots } = manifest as SiteShotManifest;
const slugs = Object.keys(shots);
const DATED = /^\/content\/projects\/.+\.webp\?v=\d{4}-\d{2}-\d{2}$/;

test("every photo in the manifest is in /public", () => {
  const missing = Object.values(shots)
    .flatMap((shot) => [
      shot.src,
      shot.dark,
      shot.cover,
      shot.coverDark,
      ...(shot.pages ?? []).flatMap((page) => [page.src, page.dark]),
    ])
    .filter((src): src is string => Boolean(src))
    .filter((src) => !existsSync(path.join(process.cwd(), "public", src)));
  expect(missing).toEqual([]);
});

test("a photo's address carries the day it was taken", () => {
  for (const slug of slugs) {
    const photos = [siteCoverOf(slug), ...sitePhotosOf(slug)];
    for (const photo of photos) {
      for (const src of [photo?.light, photo?.dark]) {
        if (src) {
          expect(src).toMatch(DATED);
        }
      }
    }
  }
});

test("every cover is of the project's own site, never a GitHub page", () => {
  const repos = slugs.filter(
    (slug) => new URL(shots[slug].url).hostname === "github.com"
  );
  expect(repos).toEqual([]);
});

test("a site's gallery starts with its landing page, then named pages", () => {
  const [landing, ...pages] = sitePhotosOf("orchard");
  expect(landing).toEqual(siteShotOf("orchard"));
  expect(pages).toHaveLength(shots.orchard.pages?.length ?? 0);
  expect(pages.every((page) => page.label)).toBe(true);
});

test("a project without photos has none", () => {
  expect(siteShotOf("no-such-project")).toBeUndefined();
  expect(siteCoverOf("no-such-project")).toBeUndefined();
  expect(sitePhotosOf("no-such-project")).toEqual([]);
});

test("the gallery shows the site, the cover art, then screenshots, each once", () => {
  expect(
    galleryPhotos({
      sitePhotos: [
        { light: "/a/site.webp?v=2026-12-11", dark: "/a/dark.webp" },
      ],
      cover: "/a/cover.webp",
      screenshots: ["/a/site.webp", "/a/one.webp"],
    }).map((photo) => photo.light)
  ).toEqual(["/a/site.webp?v=2026-12-11", "/a/cover.webp", "/a/one.webp"]);
  expect(galleryPhotos({ sitePhotos: [], screenshots: [] })).toEqual([]);
});
