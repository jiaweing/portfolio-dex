import Image from "next/image";
import { KIT, WALLPAPERS } from "@/components/brand-kit/data";
import {
  Rule,
  SAMPLE,
  Section,
  WORDMARK_INK,
  WORDMARK_PAPER,
} from "@/components/brand-kit/layout";
import { FileLink } from "@/components/brand-kit/parts";
import { cn } from "@/lib/utils";

function Wallpaper({
  file,
  name,
  short,
  phone,
}: {
  file: string;
  name: string;
  short: string;
  phone: boolean;
}) {
  return (
    <div className="rounded-3xl bg-muted p-2">
      <Image
        alt={`Wallpaper: ${name}`}
        className={cn(
          "w-full rounded-[1.1rem] object-cover",
          phone ? "aspect-[1290/2796]" : "aspect-video"
        )}
        height={phone ? 780 : 405}
        sizes={phone ? "190px" : "(min-width: 640px) 340px, 100vw"}
        src={`${KIT}/wallpaper/${file}`}
        width={phone ? 360 : 720}
      />
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 pb-2 sm:px-3">
        <h3 className="font-semibold text-foreground text-sm">
          <span className="sr-only">{phone ? "Phone, " : "Desktop, "}</span>
          {short}
        </h3>
        <FileLink
          href={`${KIT}/wallpaper/${file}`}
          label={`Wallpaper: ${name}`}
        >
          Get
        </FileLink>
      </div>
    </div>
  );
}

/** How to use the wordmark, then the wallpapers */
export function UsageAndWallpapers() {
  return (
    <>
      <Section
        id="usage"
        index={6}
        lede="Leave room around the wordmark, about the height of one letter on every side, and keep it at least 16 px tall on screen."
        title="Keep it loud and clean"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-3xl bg-muted p-2">
            <div className={SAMPLE} data-on="paper">
              {/* biome-ignore lint/performance/noImgElement: an SVG from the kit */}
              <img
                alt=""
                className="h-auto w-[70%]"
                height={152}
                loading="lazy"
                src={WORDMARK_INK}
                width={1508}
              />
            </div>
            <Rule ok>One colour on a plain fill.</Rule>
          </div>
          <div className="rounded-3xl bg-muted p-2">
            <div className={cn(SAMPLE, "relative")} data-on="ink">
              <Image
                alt=""
                className="absolute inset-0 size-full object-cover brightness-[0.45]"
                height={400}
                sizes="340px"
                src={`${KIT}/portrait/jia-wei-ng-garden.jpg`}
                width={640}
              />
              {/* biome-ignore lint/performance/noImgElement: an SVG from the kit */}
              <img
                alt=""
                className="relative h-auto w-[70%]"
                height={152}
                loading="lazy"
                src={WORDMARK_PAPER}
                width={1508}
              />
            </div>
            <Rule ok>Paper over a darkened photo or video.</Rule>
          </div>
          <div className="rounded-3xl bg-muted p-2">
            <div className={SAMPLE} data-on="ink">
              {/* biome-ignore lint/performance/noImgElement: an SVG from the kit */}
              <img
                alt=""
                className="h-auto w-[74%] -rotate-3"
                height={274}
                loading="lazy"
                src={`${KIT}/wordmark/jia-wei-ng-sticker-night.svg`}
                width={1666}
              />
            </div>
            <Rule ok>The sticker, flat or with a slight tilt.</Rule>
          </div>
          <div className="rounded-3xl bg-muted p-2">
            <div className={SAMPLE} data-on="paper">
              <span
                className="bk-mask"
                style={{
                  backgroundImage: "var(--bk-foil)",
                }}
              />
            </div>
            <Rule ok={false}>
              The gradient inside the letters. It turns harsh when small.
            </Rule>
          </div>
          <div className="rounded-3xl bg-muted p-2">
            <div className={SAMPLE} data-on="paper">
              {/* biome-ignore lint/performance/noImgElement: an SVG from the kit */}
              <img
                alt=""
                className="h-[46%] w-[52%] -rotate-6"
                height={152}
                loading="lazy"
                src={WORDMARK_INK}
                style={{ objectFit: "fill" }}
                width={1508}
              />
            </div>
            <Rule ok={false}>Stretched, squashed or redrawn.</Rule>
          </div>
          <div className="rounded-3xl bg-muted p-2">
            <div className={SAMPLE} data-on="paper">
              <span
                className="bk-mask"
                style={{ backgroundColor: "var(--bk-lime)" }}
              />
            </div>
            <Rule ok={false}>Lime or cyan letters on paper. They vanish.</Rule>
          </div>
        </div>
      </Section>

      <Section
        id="wallpapers"
        index={7}
        lede="Desktop at 3840 x 2160 and phone at 1290 x 2796."
        title="For your desk"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {WALLPAPERS.filter((paper) => !paper.phone).map((paper) => (
            <Wallpaper key={paper.file} {...paper} />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:max-w-xl">
          {WALLPAPERS.filter((paper) => paper.phone).map((paper) => (
            <Wallpaper key={paper.file} {...paper} />
          ))}
        </div>
      </Section>
    </>
  );
}
