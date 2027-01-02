import { FIRST_STAMP_PAGE, STAMP_PAGES, YEARS } from "@/lib/passport-data";
import { RosetteSymbol } from "./crest";
import { BackPage } from "./passport-back";
import { Cover } from "./passport-cover";
import { IndexPage } from "./passport-index";
import { DataPage, NoticePage, StampPage } from "./passport-pages";
import { PassportScene } from "./passport-scene";
import { InkFilters } from "./stamp";
import "./passport-scene.css";
import "./passport.css";
import "./passport-bearer.css";
import "./passport-stamps.css";
import "./passport-back.css";

/* The passport on the home page: just the book, with nothing around it. The
   cover swings open on the notice and the data page, every press turns a
   spread of stamps, and it ends on the index facing the chart inside the
   back cover. On a phone it shows one page at a time. */

/** The numbers printed on the last two pages, after the stamps */
const INDEX_PAGE = FIRST_STAMP_PAGE + STAMP_PAGES.length;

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
        end={<BackPage number={INDEX_PAGE + 1} />}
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
            <StampPage
              key={stamps[0]?.city}
              number={page + FIRST_STAMP_PAGE}
              page={page}
            />
          )),
          // Faces the last page. The stamp pages come in pairs, so nothing
          // is left blank (lib/passport-data.test.ts checks it)
          <IndexPage key="index" number={INDEX_PAGE} />,
        ]}
      />
    </>
  );
}
