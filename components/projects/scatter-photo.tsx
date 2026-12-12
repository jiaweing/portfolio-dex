"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { LightboxTrigger } from "@/components/lightbox/site-lightbox";

/** One of Jia Wei's photos, loose among the ventures on a wide screen. A
    click opens it full screen in the deck's viewer; a drag only moves it
    (drag-item.tsx drops the click that ends a drag). */
export function ScatterPhoto({
  id,
  src,
  width,
  height,
  label,
}: {
  /** Its id in the deck's viewer */
  id: string;
  src: string;
  width: number;
  height: number;
  /** Names the button that opens it */
  label: string;
}) {
  return (
    <div
      className="sp"
      data-wide={width > height ? "" : undefined}
      style={{ aspectRatio: `${width} / ${height}` } as CSSProperties}
    >
      <LightboxTrigger
        className="relative h-full w-full overflow-hidden rounded-[1.1rem]"
        itemId={id}
        label={label}
      >
        {(thumb) => (
          <Image
            {...thumb}
            alt=""
            className="select-none object-cover"
            draggable={false}
            fill
            sizes="14rem"
            src={src}
          />
        )}
      </LightboxTrigger>
    </div>
  );
}
