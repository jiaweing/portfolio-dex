"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useState } from "react";

/* The animated emoji are 40 to 175 KB each, for a picture 30px across. So
   each one opens as its first frame, a 2 KB still, and the moving file is
   fetched once the page has loaded and gone quiet, then swapped in. On a
   phone the first screen no longer waits behind half a megabyte of emoji. */

const ICONS = "/images/icons/";

/** The emoji that move, and so have a still in /images/icons/still */
const ANIMATED = new Set([
  "Comet",
  "Fire",
  "Heart with Ribbon",
  "Jack-O-Lantern",
  "Milky Way",
  "Rabbit Face",
  "Shooting Star",
  "Snowman",
  "Sun Behind Small Cloud",
  "Umbrella with Rain Drops",
]);

/** The still for an animated emoji, or null for a picture that has none */
function stillOf(src: string) {
  if (!(src.startsWith(ICONS) && src.endsWith(".webp"))) {
    return null;
  }
  const name = src.slice(ICONS.length, -".webp".length);
  return ANIMATED.has(name) ? `${ICONS}still/${name}.webp` : null;
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** Calls `run` once the page has loaded and the browser has a quiet moment */
function afterLoad(run: () => void) {
  const w = window as IdleWindow;
  let idle = 0;
  let timer = 0;
  const wait = () => {
    if (w.requestIdleCallback) {
      idle = w.requestIdleCallback(run, { timeout: 3000 });
    } else {
      timer = window.setTimeout(run, 800);
    }
  };
  if (document.readyState === "complete") {
    wait();
  } else {
    window.addEventListener("load", wait, { once: true });
  }
  return () => {
    window.removeEventListener("load", wait);
    w.cancelIdleCallback?.(idle);
    window.clearTimeout(timer);
  };
}

export function AnimatedEmoji({
  src,
  alt,
  size = 30,
  className,
}: {
  src: string;
  alt: string;
  size?: number;
  className?: string;
}) {
  const still = stillOf(src);
  // The moving file that is ready to show. Kept by name, so when `src`
  // changes the new emoji starts from its own still again.
  const [ready, setReady] = useState<string | null>(null);

  useEffect(() => {
    if (!still) {
      return;
    }
    let live = true;
    const cancel = afterLoad(() => {
      const { props } = getImageProps({ src, alt, width: size, height: size });
      const loader = new window.Image();
      loader.onload = () => {
        if (live) {
          setReady(src);
        }
      };
      if (props.srcSet) {
        loader.srcset = props.srcSet;
      }
      loader.src = props.src;
    });
    return () => {
      live = false;
      cancel();
    };
  }, [src, still, alt, size]);

  return (
    <Image
      alt={alt}
      className={className}
      height={size}
      src={still && ready !== src ? still : src}
      width={size}
    />
  );
}
