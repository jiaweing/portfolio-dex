"use client";

// biome-ignore lint/performance/noNamespaceImport: ramka documents its parts as one namespace
import * as Lightbox from "@ramka/react/lightbox";
import {
  type FocusEvent,
  type SyntheticEvent,
  useCallback,
  useState,
} from "react";

import { cn } from "@/lib/utils";

export interface LightboxItem {
  /** Unique within its gallery. Pairs each trigger with its slide. */
  id: string;
  src: string;
  /** Real alt text, or an empty string */
  alt: string;
  /** Real caption text only, shown under the media. Never invent one. */
  caption?: string;
  /** A smaller image for the thumbnail row */
  thumbnailSrc?: string;
  /** Intrinsic size. Read from the loaded file when missing. */
  width?: number;
  height?: number;
  kind?: "image" | "video";
  /** The frame a video shows before it plays */
  poster?: string;
}

export const LABELS = {
  close: "Close",
  previous: "Previous",
  next: "Next",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  imageViewer: "Image viewer",
  videoViewer: "Video viewer",
  open: "Open image",
  slides: "Media",
  thumbnails: "Thumbnails",
  slide: "slide",
  carousel: "carousel",
};

interface Size {
  width: number;
  height: number;
}
export type ImageRef = (node: HTMLImageElement | null) => void;

// Natural sizes of files already loaded on the page, by src, so a slide is
// laid out at the file's own proportions before it loads again
const sizes = new Map<string, Size>();

function rememberSize(media: HTMLImageElement | HTMLVideoElement) {
  const src = media.getAttribute("src");
  const video = media instanceof HTMLVideoElement;
  const width = video ? media.videoWidth : media.naturalWidth;
  const height = video ? media.videoHeight : media.naturalHeight;
  if (src && width > 0 && height > 0) {
    sizes.set(src, { width, height });
  }
}

const sizedRefs = new WeakMap<ImageRef, ImageRef>();

/** Wraps a trigger's imageRef so it also notes the image's natural size */
export function sizedImageRef(imageRef: ImageRef): ImageRef {
  let ref = sizedRefs.get(imageRef);
  if (!ref) {
    ref = (node) => {
      imageRef(node);
      if (!node) {
        return;
      }
      if (node.complete) {
        rememberSize(node);
      } else {
        node.addEventListener("load", () => rememberSize(node), {
          once: true,
        });
      }
    };
    sizedRefs.set(imageRef, ref);
  }
  return ref;
}

export function pauseVideos() {
  for (const video of document.querySelectorAll<HTMLVideoElement>(
    "[data-ramka-content] video"
  )) {
    video.pause();
  }
}

// Keys and focus inside the viewer stop at the viewer. Without this the
// page's own listeners on document (a modal that closes on Escape, a
// carousel on the arrow keys, a drawer's focus trap) act on them too. React
// handles its events in its own listener on the root, which runs before
// those, so ramka's handlers still run.
export function keepInViewer(event: SyntheticEvent) {
  event.nativeEvent.stopImmediatePropagation();
}

/** The trigger hands focus to the viewer without a focus trap taking it back */
export function keepFocusMove(event: FocusEvent) {
  const next = event.relatedTarget;
  if (next instanceof Element && next.closest("[data-ramka-portal]")) {
    keepInViewer(event);
  }
}

export const fadeClass =
  "opacity-0 transition-opacity duration-240 ease-out motion-reduce:duration-120 data-open:opacity-100 data-open:starting:opacity-0";

// Chrome hides while the viewer is pulled down to close. visibility keeps
// hidden controls out of the tab order; it flips at the end of the fade out.
export const chromeClass = cn(
  "visible opacity-100 [transition:opacity_200ms,visibility_0s_linear_0s]",
  "group-data-pulling/viewer:invisible group-data-pulling/viewer:opacity-0",
  "group-data-pulling/viewer:[transition:opacity_200ms,visibility_0s_linear_200ms]",
  "group-data-pull-dismissing/viewer:invisible group-data-pull-dismissing/viewer:opacity-0"
);

export const controlClass = cn(
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white outline-none max-md:size-11",
  "transition-[background-color,opacity] duration-150 ease-out hover:bg-white/20",
  "focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2",
  "data-disabled:cursor-default data-disabled:opacity-35 data-disabled:hover:bg-white/12 [&_svg]:size-5"
);

function useMediaSize(item: LightboxItem) {
  const [, setLoaded] = useState(0);
  const size: Size | undefined =
    item.width && item.height
      ? { width: item.width, height: item.height }
      : sizes.get(item.src);
  const known = size !== undefined;
  const { src } = item;
  // Without a stored size, the file's own size is read once it loads, or
  // straight away when it is already complete (a cached file can finish
  // before a load listener is attached)
  const mediaRef = useCallback(
    (media: HTMLImageElement | HTMLVideoElement | null) => {
      if (known || !media) {
        return;
      }
      const measure = () => {
        rememberSize(media);
        if (sizes.has(src)) {
          setLoaded((count) => count + 1);
        }
      };
      const video = media instanceof HTMLVideoElement;
      if (video ? media.readyState >= 1 : media.complete) {
        measure();
        return;
      }
      const type = video ? "loadedmetadata" : "load";
      media.addEventListener(type, measure, { once: true });
      return () => media.removeEventListener(type, measure);
    },
    [known, src]
  );
  return { size, mediaRef };
}

/** One item in the viewer: the whole file, never stretched or cropped */
export function LightboxSlide({
  item,
  index,
  label,
}: {
  item: LightboxItem;
  index: number;
  label?: string;
}) {
  const { size, mediaRef } = useMediaSize(item);
  const isVideo = item.kind === "video";
  const media = (
    <Lightbox.Media
      className="overflow-hidden md:rounded-lg [&>img]:select-none [&>img]:object-contain [&>video]:object-contain"
      height={size?.height}
      width={size?.width}
    >
      {isVideo ? (
        // biome-ignore lint/a11y/useMediaCaption: the site's videos carry no captions track
        <video
          className="bg-black"
          controls
          height={size?.height}
          playsInline
          poster={item.poster}
          preload="metadata"
          ref={mediaRef}
          src={item.src}
          width={size?.width}
        />
      ) : (
        // biome-ignore lint/performance/noImgElement: the viewer zooms and morphs the plain img
        <img
          alt={item.alt}
          draggable={false}
          height={size?.height}
          ref={mediaRef}
          src={item.src}
          width={size?.width}
        />
      )}
    </Lightbox.Media>
  );

  return (
    <Lightbox.Slide className="h-full min-w-full flex-[0_0_100%] px-6 pt-(--viewer-top) pb-(--viewer-bottom) max-md:px-0">
      <Lightbox.Item
        aria-label={label}
        aria-roledescription={LABELS.slide}
        caption={item.caption || undefined}
        index={index}
        itemId={item.id}
      >
        {isVideo ? (
          <div className="grid size-full place-items-center [container-type:size]">
            {media}
          </div>
        ) : (
          <Lightbox.Zoom>{media}</Lightbox.Zoom>
        )}
      </Lightbox.Item>
    </Lightbox.Slide>
  );
}
