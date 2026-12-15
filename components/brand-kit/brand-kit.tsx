import { ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import {
  bios,
  CONTACT_EMAIL,
  ELSEWHERE,
  KIT,
  NAME_ROWS,
  PAGE_COLOURS,
  PORTRAITS,
  SECTIONS,
  SPOT_COLOURS,
  TYPEFACES,
  WORDMARKS,
} from "@/components/brand-kit/data";
import { BrandHero } from "@/components/brand-kit/hero";
import {
  SAMPLE,
  Section,
  TEXT_LINK,
  Tile,
} from "@/components/brand-kit/layout";
import { LogoSection } from "@/components/brand-kit/logo";
import {
  BioCard,
  FileLink,
  NameRow,
  Swatch,
} from "@/components/brand-kit/parts";
import { UsageAndWallpapers } from "@/components/brand-kit/usage";
import { isThirdParty, linkTarget } from "@/lib/links";
import "./brand-kit.css";

/** `posts` is the number of blog posts; `zipSize` the size of the zip */
export function BrandKit({
  posts,
  zipSize,
}: {
  posts: number;
  zipSize: string | null;
}) {
  return (
    <div className="bk pb-16">
      <BrandHero zipSize={zipSize} />

      <nav aria-label="Sections" className="mt-8 flex flex-wrap gap-2">
        {SECTIONS.map((section) => (
          <a
            className="rounded-full bg-muted px-3.5 py-1.5 font-medium text-foreground text-sm transition-colors hover:bg-foreground hover:text-background"
            href={`#${section.id}`}
            key={section.id}
          >
            {section.label}
          </a>
        ))}
      </nav>

      <Section
        id="name"
        index={1}
        lede="Jia Wei is the given name and Ng is the family name. The wordmark is the name in Dela Gothic One, plain or as a printed sticker. Every file is a vector, so use the SVG whenever you can."
        title="The name"
      >
        <div className="grid gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="rounded-3xl bg-muted p-3">
            {NAME_ROWS.map((row) => (
              <NameRow key={row.label} {...row} />
            ))}
            <p className="bk-hand px-3 pt-2 pb-1 text-foreground text-xl">
              two words, two capitals
            </p>
          </div>
          <div className="bk-sample min-h-56 rounded-3xl p-8" data-on="paper">
            {/* biome-ignore lint/performance/noImgElement: an SVG from the kit, drawn as it downloads */}
            <img
              alt="Jia Wei Ng wordmark"
              className="w-full max-w-xl -rotate-2"
              height={274}
              src={`${KIT}/wordmark/jia-wei-ng-sticker-lime.svg`}
              width={1666}
            />
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {WORDMARKS.map((mark) => (
            <Tile
              key={mark.file}
              name={mark.name}
              note={mark.note}
              sample={
                <div className={SAMPLE} data-on={mark.on}>
                  {/* biome-ignore lint/performance/noImgElement: an SVG from the kit, drawn as it downloads */}
                  <img
                    alt={`Jia Wei Ng wordmark: ${mark.name}`}
                    className="h-auto w-[78%]"
                    height={mark.file.includes("sticker") ? 274 : 152}
                    loading="lazy"
                    src={`${KIT}/wordmark/${mark.file}.svg`}
                    width={mark.file.includes("sticker") ? 1666 : 1508}
                  />
                </div>
              }
            >
              <FileLink
                href={`${KIT}/wordmark/${mark.file}.svg`}
                label={`${mark.name} wordmark, SVG`}
              >
                SVG
              </FileLink>
              <FileLink
                href={`${KIT}/wordmark/${mark.file}.png`}
                label={`${mark.name} wordmark, PNG`}
              >
                PNG
              </FileLink>
            </Tile>
          ))}
        </div>
      </Section>

      <LogoSection />

      <Section
        id="portraits"
        index={3}
        lede="Three photos, square, with a round cut of each for profile pictures. Crop them to fit your layout."
        title="Portraits"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {PORTRAITS.map((portrait) => (
            <Tile
              key={portrait.id}
              name={portrait.name}
              note={`${portrait.size} x ${portrait.size} px`}
              sample={
                <Image
                  alt={portrait.alt}
                  className="aspect-square w-full rounded-[1.1rem] object-cover"
                  height={720}
                  sizes="(min-width: 640px) 340px, 100vw"
                  src={`${KIT}/portrait/jia-wei-ng-${portrait.id}.jpg`}
                  width={720}
                />
              }
            >
              <FileLink
                href={`${KIT}/portrait/jia-wei-ng-${portrait.id}.jpg`}
                label={`${portrait.name} portrait, square JPG`}
              >
                Square
              </FileLink>
              <FileLink
                href={`${KIT}/avatar/jia-wei-ng-${portrait.id}-round.png`}
                label={`${portrait.name} portrait, round PNG`}
              >
                Round
              </FileLink>
            </Tile>
          ))}
        </div>
      </Section>

      <Section
        id="colour"
        index={4}
        lede="Cream paper, warm ink and seven spot inks. The inks are bright, so they carry ink text, never white. Press a colour to copy it."
        title="Paper, ink and seven inks"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {PAGE_COLOURS.map((colour) => (
            <Swatch big className="min-h-48" colour={colour} key={colour.id} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {SPOT_COLOURS.map((colour) => (
            <Swatch
              className="min-h-32 max-sm:last:col-span-2"
              colour={colour}
              key={colour.id}
            />
          ))}
        </div>
        <div className="bk-foil mt-3 flex min-h-36 flex-col justify-between rounded-2xl p-4 text-[oklch(0.2_0.02_62)]">
          <span className="bk-display text-sm">The 2026 gradient</span>
          <span className="max-w-md font-medium text-sm leading-snug">
            All seven inks in a row. Keep it wide and let it drift: on a small
            shape, stretch it to about four times the width so only a couple of
            colours show at once.
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-3xl bg-muted px-4 py-3">
          <span className="mr-2 text-muted-foreground text-sm">
            Take the palette with you
          </span>
          <FileLink
            href={`${KIT}/colour/jiaweing-colours.css`}
            label="Colours as CSS variables"
          >
            CSS
          </FileLink>
          <FileLink
            href={`${KIT}/colour/jiaweing-colours.json`}
            label="Colours as JSON"
          >
            JSON
          </FileLink>
          <FileLink
            href={`${KIT}/colour/jiaweing-palette.png`}
            label="Swatch sheet, PNG"
          >
            Swatch sheet
          </FileLink>
        </div>
      </Section>

      <Section
        id="type"
        index={5}
        lede="Three faces, all free under the SIL Open Font License."
        title="Three voices"
      >
        <div className="grid gap-3 lg:grid-cols-3">
          {TYPEFACES.map((face) => (
            <div
              className="flex flex-col justify-between gap-8 rounded-3xl bg-muted p-6 text-foreground"
              key={face.id}
            >
              {face.id === "display" && (
                <p className="bk-specimen-display">Build more than you plan.</p>
              )}
              {face.id === "body" && (
                <p className="bk-specimen-body">
                  I build things for the web and desktop, and I write about
                  technology, AI, startups, and the things I&apos;m trying to
                  figure out along the way.
                </p>
              )}
              {face.id === "hand" && (
                <p className="bk-specimen-hand">
                  psst, this one is for the notes in the margin
                </p>
              )}
              <div>
                <h3 className="font-semibold">{face.name}</h3>
                <p className="text-muted-foreground text-sm">{face.role}</p>
                <a
                  className="mt-3 inline-flex items-center gap-1 rounded-full bg-background px-3 py-1.5 font-semibold text-xs transition-colors hover:bg-foreground hover:text-background"
                  href={face.href}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Get {face.name}
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="bio"
        index={6}
        lede="Three lengths, ready to paste into a programme, a speaker page or show notes."
        title="Bio"
      >
        <div className="grid gap-3 lg:grid-cols-2">
          {bios(posts).map((bio) => (
            <BioCard
              className={bio.id === "long" ? "lg:col-span-2" : undefined}
              key={bio.id}
              name={bio.name}
              text={bio.text}
            />
          ))}
        </div>
      </Section>

      <UsageAndWallpapers />

      <div className="mt-20 grid gap-3 lg:grid-cols-2">
        <div className="rounded-3xl bg-muted p-6">
          <h2 className="bk-display text-foreground text-lg">Using it</h2>
          <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
            Use the kit freely in articles, talks, podcasts, videos and event
            pages about Jia Wei or his work. Please don&apos;t edit the face in
            a photo or generate new ones from it, and ask first before using the
            name or photos in a way that suggests he backs a product.
          </p>
          <p className="mt-3 text-muted-foreground text-sm">
            Need another size or format? Email{" "}
            <a className={TEXT_LINK} href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </div>
        <div className="rounded-3xl bg-muted p-6">
          <h2 className="bk-display text-foreground text-lg">Link to</h2>
          <p className="mt-2 text-muted-foreground text-sm leading-relaxed">
            The places to point people at.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ELSEWHERE.map((link) => (
              <a
                className="inline-flex items-center gap-1 rounded-full bg-background px-3 py-1.5 font-semibold text-foreground text-xs transition-colors hover:bg-foreground hover:text-background"
                href={link.href}
                key={link.name}
                {...linkTarget(link.href)}
              >
                {link.name}
                {isThirdParty(link.href) ? (
                  <ArrowUpRight aria-hidden="true" className="size-3" />
                ) : (
                  <ArrowRight aria-hidden="true" className="size-3" />
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
