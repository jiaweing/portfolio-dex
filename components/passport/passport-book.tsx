import { STAMP_PAGES, YEARS } from "@/lib/passport-data";
import { RosetteSymbol } from "./crest";
import { Cover } from "./passport-cover";
import {
  BackPage,
  DataPage,
  EmptyPage,
  NoticePage,
  StampPage,
} from "./passport-pages";
import { PassportScene } from "./passport-scene";
import { InkFilters } from "./stamp";
import "./passport-scene.css";
import "./passport.css";
import "./passport-bearer.css";
import "./passport-stamps.css";

/* The passport on the home page: just the book, with nothing around it. The
   cover swings open on the notice and the data page, and every press turns
   a spread of stamps. On a phone it shows one page at a time. */

/** `heading` is h2 inside a page that has its own h1; null leaves it out,
    for a section that shows its own heading, like the home page's */
export function PassportBook({
  heading: Title = "h2",
  id = "passport",
  inWindow = false,
}: {
  heading?: "h1" | "h2" | null;
  id?: string;
  /** In the home page's window, where it opens by itself */
  inWindow?: boolean;
}) {
  return (
    <>
      <InkFilters>
        <RosetteSymbol />
      </InkFilters>
      <PassportScene
        cover={<Cover />}
        end={<BackPage />}
        header={
          Title ? (
            <Title className="sr-only">
              Passport, travel record {YEARS.from} to {YEARS.to}
            </Title>
          ) : null
        }
        id={id}
        inWindow={inWindow}
        pages={[
          <NoticePage key="notice" />,
          <DataPage key="data" />,
          ...STAMP_PAGES.map((stamps, page) => (
            <StampPage key={stamps[0]?.city} number={page + 3} page={page} />
          )),
          // Blank pages to finish on, enough that the book has an odd page
          // count and the last spread is full
          <EmptyPage key="empty-1" />,
          <EmptyPage key="empty-2" />,
          <EmptyPage key="empty-3" />,
        ]}
      />
    </>
  );
}
