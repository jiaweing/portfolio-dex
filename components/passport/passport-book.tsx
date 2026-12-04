import { OBSERVATIONS, STAMP_PAGES, YEARS } from "@/lib/passport-data";
import { RosetteSymbol } from "./crest";
import {
  BackPage,
  Cover,
  DataPage,
  EmptyPage,
  NoticePage,
  ObservationsPage,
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

/** `heading` is h2 inside a page that has its own h1, like the home page */
export function PassportBook({
  heading: Title = "h2",
  id = "passport",
}: {
  heading?: "h1" | "h2";
  id?: string;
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
          <Title className="sr-only">
            Passport, travel record {YEARS.from} to {YEARS.to}
          </Title>
        }
        id={id}
        pages={[
          <NoticePage key="notice" />,
          <DataPage key="data" />,
          ...STAMP_PAGES.map((stamps, page) => (
            <StampPage key={stamps[0]?.city} number={page + 3} page={page} />
          )),
          <ObservationsPage
            key="notes"
            notes={OBSERVATIONS}
            number={STAMP_PAGES.length + 3}
          />,
          <EmptyPage key="empty" number={STAMP_PAGES.length + 4} />,
        ]}
      />
    </>
  );
}
