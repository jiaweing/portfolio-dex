"use client";

import { Download } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  HERO_LOOKS,
  type HeroLook,
  KIT,
  KIT_ZIP,
} from "@/components/brand-kit/data";
import { Star } from "@/components/brand-kit/parts";
import { cn } from "@/lib/utils";

/** The slab at the top of the kit. The dots under the download button fill
    it with another of the brand's colours, so you can see the pieces on
    each. `zipSize` is the size of the zip, such as "2.9 MB". */
export function BrandHero({ zipSize }: { zipSize: string | null }) {
  const [look, setLook] = useState<HeroLook>("foil");
  // The sticker that reads on the fill: night on ink, pink on lime
  let sticker = "lime";
  if (look === "ink") {
    sticker = "night";
  } else if (look === "lime") {
    sticker = "pink";
  }

  return (
    <section
      className={cn("bk-hero", look === "foil" && "bk-foil")}
      data-look={look}
    >
      <div>
        <p className="bk-hand text-2xl">for press, talks and podcasts</p>
        <h1 className="bk-hero-title mt-2">
          Brand
          <br />
          kit
        </h1>
        <p className="mt-5 max-w-md font-medium text-lg leading-snug">
          The name, the logo, the portraits, the colours and the type of
          jiaweing.com. Free to use when you write or talk about Jia Wei.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <a className="bk-cta" download href={KIT_ZIP}>
            <Download aria-hidden="true" className="size-4" />
            Download everything
          </a>
          {zipSize && (
            <span className="font-semibold text-sm">ZIP, {zipSize}</span>
          )}
        </div>
        <div className="mt-8">
          <p className="bk-hand text-xl" id="bk-try">
            try it on
          </p>
          <fieldset
            aria-labelledby="bk-try"
            className="mt-2 flex flex-wrap gap-3"
          >
            {HERO_LOOKS.map((option) => (
              <button
                aria-label={option.name}
                aria-pressed={look === option.id}
                className="bk-look"
                data-look={option.id}
                key={option.id}
                onClick={() => setLook(option.id)}
                title={option.name}
                type="button"
              />
            ))}
          </fieldset>
        </div>
      </div>

      <div aria-hidden="true" className="bk-art">
        <div className="bk-print">
          <Image
            alt=""
            className="block aspect-square w-full rounded-[0.2rem] object-cover"
            height={640}
            priority
            sizes="(min-width: 768px) 270px, 60vw"
            src={`${KIT}/portrait/jia-wei-ng-garden.jpg`}
            width={640}
          />
          <span className="bk-print-note">hi, I&apos;m Jia Wei</span>
        </div>
        <Image
          alt=""
          className="bk-art-avatar"
          height={256}
          sizes="110px"
          src={`${KIT}/avatar/jia-wei-ng-beach-round.png`}
          width={256}
        />
        {/* biome-ignore lint/performance/noImgElement: an SVG from the kit, drawn as it downloads */}
        <img
          alt=""
          className="bk-art-sticker"
          height={274}
          src={`${KIT}/wordmark/jia-wei-ng-sticker-${sticker}.svg`}
          width={1666}
        />
        <Star
          className="top-[6%] right-0 w-[11%]"
          fill="var(--bk-pink)"
          style={{ animationDelay: "-1s" }}
        />
        <Star
          className="bottom-[30%] left-[4%] w-[8%]"
          fill="var(--bk-cyan)"
          style={{ animationDelay: "-2.6s" }}
        />
        <Star
          className="right-[3%] bottom-0 w-[14%]"
          fill="var(--bk-amber)"
          style={{ animationDelay: "-3.8s" }}
        />
      </div>
    </section>
  );
}
