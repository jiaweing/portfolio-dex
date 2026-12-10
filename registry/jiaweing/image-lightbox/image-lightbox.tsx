"use client";

// biome-ignore lint/performance/noNamespaceImport: ramka documents its parts as one namespace
import * as Lightbox from "@ramka/react/lightbox";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import {
  chromeClass,
  controlClass,
  fadeClass,
  type ImageRef,
  keepFocusMove,
  keepInViewer,
  LABELS,
  type LightboxItem,
  LightboxSlide,
  pauseVideos,
  sizedImageRef,
} from "./image-lightbox-slide";

/** A gallery shows its thumbnail row from this many items, on desktop */
const THUMBNAILS_FROM = 4;

const navClass = cn(
  controlClass,
  chromeClass,
  "absolute top-1/2 z-2 -translate-y-1/2 data-disabled:pointer-events-none data-disabled:opacity-0 max-md:hidden"
);

interface ImageLightboxGroupProps {
  /** Every item the viewer can show, in order */
  items: LightboxItem[];
  /** The triggers, anywhere inside */
  children: ReactNode;
  /** Called with the index of each item the viewer moves to */
  onIndexChange?: (index: number) => void;
}

/**
 * A full-screen viewer for a set of images or videos. Wrap the gallery's
 * triggers in it; each ImageLightboxTrigger opens its own item. Swipe, the
 * arrow keys or the buttons move between items, pinch or the buttons zoom,
 * and Escape, the close button or a pull down closes it.
 */
function ImageLightboxGroup({
  items,
  children,
  onIndexChange,
}: ImageLightboxGroupProps) {
  if (items.length === 0) {
    return children;
  }
  const many = items.length > 1;
  const thumbnails = items.length >= THUMBNAILS_FROM;
  const hasImage = items.some((item) => item.kind !== "video");

  return (
    <Lightbox.Root
      onBeforeClose={pauseVideos}
      onValueChange={(_, { index }) => {
        pauseVideos();
        onIndexChange?.(index);
      }}
      viewTransition="snappy"
    >
      {children}
      {/* Dark tokens in light mode too: media always sits on the darkest surface */}
      <Lightbox.Portal
        className="dark pointer-events-auto relative z-1000 font-sans"
        onBlur={keepInViewer}
        onFocus={keepInViewer}
        onKeyDown={keepInViewer}
      >
        <Lightbox.Backdrop
          className={cn(
            "fixed inset-0 bg-background opacity-0 transition-opacity motion-reduce:duration-120",
            "duration-[var(--lightbox-pull-snap-duration,240ms)] ease-[var(--lightbox-pull-snap-easing,ease-out)]",
            "data-open:opacity-[calc(1_-_var(--lightbox-pull-progress,0)*0.7)] data-open:starting:opacity-0 data-pulling:transition-none"
          )}
        />
        <Lightbox.Content
          aria-label={hasImage ? LABELS.imageViewer : LABELS.videoViewer}
          className={cn(
            "group/viewer fixed inset-0 flex flex-col overscroll-contain text-sm text-white/80 outline-none",
            "[--viewer-top:calc(4.5rem_+_env(safe-area-inset-top,0px))]",
            many
              ? "[--viewer-bottom:calc(4.5rem_+_env(safe-area-inset-bottom,0px))]"
              : "[--viewer-bottom:calc(3rem_+_env(safe-area-inset-bottom,0px))]",
            thumbnails &&
              "md:[--viewer-bottom:calc(9.25rem_+_env(safe-area-inset-bottom,0px))]",
            fadeClass
          )}
        >
          <div
            className={cn(
              "absolute top-[calc(1rem_+_env(safe-area-inset-top,0px))] right-4 z-3 flex gap-2",
              chromeClass,
              "max-md:group-data-zoomed/viewer:invisible max-md:group-data-zoomed/viewer:opacity-0"
            )}
          >
            {hasImage ? (
              <>
                <Lightbox.ZoomOut
                  aria-label={LABELS.zoomOut}
                  className={controlClass}
                >
                  <Minus aria-hidden />
                </Lightbox.ZoomOut>
                <Lightbox.ZoomIn
                  aria-label={LABELS.zoomIn}
                  className={controlClass}
                >
                  <Plus aria-hidden />
                </Lightbox.ZoomIn>
              </>
            ) : null}
            <Lightbox.Close aria-label={LABELS.close} className={controlClass}>
              <X aria-hidden />
            </Lightbox.Close>
          </div>

          <Lightbox.Slides
            aria-label={LABELS.slides}
            aria-roledescription={LABELS.carousel}
            className="flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item, index) => (
              <LightboxSlide
                index={index}
                item={item}
                key={item.id}
                // With thumbnails, each slide takes its name from its thumbnail
                label={
                  many && !thumbnails
                    ? `${index + 1} of ${items.length}`
                    : undefined
                }
              />
            ))}
          </Lightbox.Slides>

          {many ? (
            <>
              <Lightbox.Previous
                aria-label={LABELS.previous}
                className={cn(navClass, "left-4")}
              >
                <ChevronLeft aria-hidden />
              </Lightbox.Previous>
              <Lightbox.Next
                aria-label={LABELS.next}
                className={cn(navClass, "right-4")}
              >
                <ChevronRight aria-hidden />
              </Lightbox.Next>
            </>
          ) : null}

          <div
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 z-1 flex flex-col items-center gap-1.5 px-4 pb-[calc(1rem_+_env(safe-area-inset-bottom,0px))] text-center leading-snug",
              chromeClass,
              "group-data-zoomed/viewer:invisible group-data-zoomed/viewer:opacity-0"
            )}
          >
            <Lightbox.Caption className="pointer-events-auto not-data-has-caption:hidden max-w-[min(100%,72ch)] select-text" />
            {many ? (
              <Lightbox.Counter className="tabular-nums [direction:ltr] [unicode-bidi:isolate]">
                {({ current, total }) => `${current} of ${total}`}
              </Lightbox.Counter>
            ) : null}
            {thumbnails ? (
              <Lightbox.ThumbnailGroup
                aria-label={LABELS.thumbnails}
                className="pointer-events-auto mt-2.5 flex max-w-full gap-2 overflow-x-auto pb-1 [scrollbar-width:none] max-md:hidden"
              >
                {items.map((item, index) => (
                  <Lightbox.Thumbnail
                    aria-label={`${index + 1} of ${items.length}`}
                    className="h-14 flex-none cursor-pointer border-transparent border-b-2 pb-1 opacity-55 outline-none transition-opacity duration-150 ease-out hover:opacity-80 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 data-active:border-primary data-active:opacity-100"
                    index={index}
                    key={item.id}
                  >
                    {/* biome-ignore lint/performance/noImgElement: a small plain thumbnail */}
                    <img
                      alt=""
                      className="block h-12.5 w-auto max-w-30 rounded-md object-cover"
                      draggable={false}
                      height={item.height}
                      src={item.thumbnailSrc ?? item.poster ?? item.src}
                      width={item.width}
                    />
                  </Lightbox.Thumbnail>
                ))}
              </Lightbox.ThumbnailGroup>
            ) : null}
          </div>
        </Lightbox.Content>
      </Lightbox.Portal>
    </Lightbox.Root>
  );
}

interface ImageLightboxTriggerProps
  extends Omit<
    ComponentProps<typeof Lightbox.Trigger>,
    "children" | "className"
  > {
  /** The item this opens */
  itemId: string;
  className?: string;
  /** Attach imageRef to the thumbnail img, so the viewer morphs from it */
  children: (state: { imageRef: ImageRef }) => ReactNode;
}

/**
 * A thumbnail button that opens its item in the enclosing
 * ImageLightboxGroup, with a zoom-in cursor. Give the image inside
 * triggerImageClass for the 2% hover scale.
 */
function ImageLightboxTrigger({
  className,
  children,
  onBlur,
  ...props
}: ImageLightboxTriggerProps) {
  return (
    <Lightbox.Trigger
      className={cn(
        "group/lightbox block cursor-zoom-in overflow-hidden outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
        className
      )}
      data-slot="image-lightbox-trigger"
      onBlur={(event) => {
        keepFocusMove(event);
        onBlur?.(event);
      }}
      {...props}
    >
      {({ imageRef }) => children({ imageRef: sizedImageRef(imageRef) })}
    </Lightbox.Trigger>
  );
}

/** Classes for a trigger's image: a 2% scale on hover */
const triggerImageClass =
  "transition-transform duration-240 ease-out group-hover/lightbox:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover/lightbox:scale-100";

interface ImageLightboxProps {
  src: string;
  /** Real alt text, or an empty string */
  alt: string;
  /** A smaller image for the thumbnail. Defaults to src. */
  thumbnailSrc?: string;
  /** Classes for the thumbnail image */
  className?: string;
  /** Classes for the thumbnail button around it */
  triggerClassName?: string;
  /** Intrinsic size of the image, so the page does not shift */
  width?: number;
  height?: number;
  /** Real caption text, shown under the full image */
  caption?: string;
}

/** One image that opens full screen on its own, for post and page bodies */
function ImageLightbox({
  src,
  alt,
  thumbnailSrc,
  className,
  triggerClassName,
  width,
  height,
  caption,
}: ImageLightboxProps) {
  const item: LightboxItem = { id: src, src, alt, caption, width, height };
  return (
    <ImageLightboxGroup items={[item]}>
      <ImageLightboxTrigger
        aria-label={alt ? undefined : LABELS.open}
        className={cn("w-full rounded-lg", triggerClassName)}
        itemId={item.id}
      >
        {({ imageRef }) => (
          // biome-ignore lint/performance/noImgElement: works outside Next.js too, and the viewer morphs from the plain img
          <img
            alt={alt}
            className={cn(
              "h-auto w-full rounded-lg",
              triggerImageClass,
              className
            )}
            height={height}
            loading="lazy"
            ref={imageRef}
            src={thumbnailSrc ?? src}
            width={width}
          />
        )}
      </ImageLightboxTrigger>
    </ImageLightboxGroup>
  );
}

export {
  ImageLightbox,
  ImageLightboxGroup,
  ImageLightboxTrigger,
  type ImageLightboxGroupProps,
  type ImageLightboxProps,
  type ImageLightboxTriggerProps,
  triggerImageClass,
};
export type { LightboxItem } from "./image-lightbox-slide";
