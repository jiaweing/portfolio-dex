import puppeteer, { type Browser } from "puppeteer";
import { isVenture } from "@/components/projects/project-list";
import { getProjects, type Project } from "@/lib/content";
import { type SiteShot, siteCoverPath, siteShotPath } from "@/lib/site-shots";
import {
  LOAD_TIMEOUT_MS,
  message,
  photographSchemes,
  readManifest,
  saveManifest,
  today,
} from "./site-shot-photo";

/* Photographs the covers for the cards on /projects, and the other pages of
   each site for the gallery on the project's own page. Run it for projects
   that scripts/capture-site-shots.ts has photographed already:

   bun --preload ./scripts/fumadocs-preload.ts scripts/site-shot-covers.ts ryu supply

   Each project gets a tall cover (cover-site.webp), and every page listed for
   it in data/site-shots.json is photographed again. To add a page, write its
   src (the next page-N.webp), url and label into the manifest and run this.
   The list is kept by hand: sign-in screens, empty states and pages with
   other people's posts do not belong in it.

   An open source project's landing page is taken here too, because
   capture-site-shots.ts only does ventures. A project with no site of its own
   keeps its cover art or its gradient.

   A tall photo of a page that fills just one screen comes out half empty.
   Set that project's "cover" to its "src" in the manifest, and its card
   keeps the landing page photo instead. */

const WEBP = /\.webp$/;
// Bun can quit mid-run once the browser's socket is all that is left to wait
// on, so a timer holds the run open until it is done
const KEEP_ALIVE_MS = 10_000;

const darkPath = (src: string) => src.replace(WEBP, "-dark.webp");

/** Photographs one project's cover and other pages. A photo that fails keeps
    the old one; a first cover that fails throws. */
async function shootCovers(
  browser: Browser,
  project: Project,
  known: SiteShot
): Promise<SiteShot> {
  const { slug } = project;
  const shot: SiteShot = { ...known };
  const take = async (href: string, src: string, shape: "wide" | "tall") => {
    const paths = { light: src, dark: darkPath(src) };
    const { hasDark } = await photographSchemes(browser, href, paths, {
      timeout: LOAD_TIMEOUT_MS,
      sameHostAs: new URL(href),
      askToggle: true,
      shape,
    });
    return hasDark ? paths.dark : undefined;
  };

  if (!isVenture(project)) {
    shot.dark = await take(shot.url, siteShotPath(slug), "wide");
    shot.capturedAt = today();
  }
  if (shot.cover === shot.src) {
    shot.coverDark = shot.dark;
  } else {
    const cover = siteCoverPath(slug);
    shot.coverDark = await take(shot.url, cover, "tall");
    shot.cover = cover;
  }
  shot.coversAt = today();
  const pages: SiteShot["pages"] = [];
  for (const page of shot.pages ?? []) {
    try {
      const dark = await take(page.url, page.src, "wide");
      pages.push({ ...page, dark });
      console.log(`page  ${slug}: ${page.url}`);
    } catch (error) {
      pages.push(page);
      console.warn(`keep  ${slug}: ${page.url}: ${message(error)}`);
    }
  }
  shot.pages = pages.length > 0 ? pages : undefined;
  return shot;
}

async function main() {
  const only = process.argv.slice(2);
  if (only.length === 0) {
    throw new Error("Name the projects to photograph, such as: ryu supply");
  }
  const projects = await getProjects();
  const manifest = readManifest();
  const keepAlive = setInterval(() => undefined, KEEP_ALIVE_MS);
  try {
    for (const slug of only) {
      const project = projects.find((p) => p.slug === slug);
      const known = manifest.shots[slug];
      if (!(project && known)) {
        console.warn(`skip  ${slug}: no photographed site`);
        continue;
      }
      if (known.archived) {
        console.warn(`skip  ${slug}: its site is gone`);
        continue;
      }
      // A browser of its own, so one site's crash cannot spoil the next
      const browser = await puppeteer.launch({ headless: true });
      try {
        manifest.shots[slug] = await shootCovers(browser, project, known);
        saveManifest(manifest);
        console.log(`cover ${slug}: ${known.url}`);
      } catch (error) {
        console.warn(`keep  ${slug}: ${message(error)}`);
      } finally {
        await browser.close().catch(() => undefined);
      }
    }
  } finally {
    clearInterval(keepAlive);
  }
  console.log("Look at the new photos before committing.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
