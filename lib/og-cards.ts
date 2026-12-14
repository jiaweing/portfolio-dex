import cards from "@/data/og-cards.json";
import { ogImageName, siteUrl } from "@/lib/metadata";

/* The share cards scripts/generate-og.ts saved in public/og: shots of the
   pages themselves, by file name without .png. The script writes the list
   after every run, so a page only points at a card that is there. Server
   only: lib/metadata.ts is also loaded in the browser and stays free of it. */
const saved = new Set<string>(cards);

/** The saved share card of a route such as /blog/some-post as a full URL,
    or undefined when the route has none yet */
export function savedOgCard(route: string): string | undefined {
  const name = ogImageName(route);
  return saved.has(name) ? siteUrl(`/og/${name}.png`) : undefined;
}
