"use client";

// biome-ignore lint/performance/noNamespaceImport: ramka ships its parts as one namespace (Lightbox.Root, Lightbox.Trigger and so on)
import * as Lightbox from "@ramka/react/lightbox";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import type { KeyboardEvent, PointerEvent } from "react";
import { cn } from "@/lib/utils";
import {
  type LightboxImage,
  useLightboxHost,
  useLightboxSizes,
} from "./site-lightbox";

// A round glass button, in the site colours for light and dark
const controlClass = cn(
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full",
  "border border-border bg-background/70 text-foreground shadow-sm backdrop-blur-xl",
  "outline-none transition-[background-color,opacity,scale] duration-150 ease-out",
  "hover:bg-muted active:scale-95",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4"
);

// Controls fade in on open and step aside while the image is pulled to close.
// visibility keeps hidden controls out of the tab order
const gestureHideClass = cn(
  "visible opacity-100 starting:opacity-0 [transition:opacity_200ms,visibility_0s_linear_0s]",
  "group-data-pulling/lb:invisible group-data-pulling/lb:opacity-0",
  "group-data-pulling/lb:[transition:opacity_200ms,visibility_0s_linear_200ms]",
  "group-data-pull-dismissing/lb:invisible group-data-pull-dismissing/lb:opacity-0 group-data-pull-dismissing/lb:transition-none"
);

const zoomHideClass =
  "group-data-zoomed/lb:invisible group-data-zoomed/lb:opacity-0 group-data-zoomed/lb:[transition:opacity_200ms,visibility_0s_linear_200ms]";

// Inside a drawer host, presses on the viewer must not reach the drawer's own
// drag handler, which would take the pointer away from ramka's gestures.
// ramka listens on its elements directly, so it has seen the press already
function keepPressInViewer(event: PointerEvent<HTMLElement>) {
  event.stopPropagation();
}

const NAVIGATION_KEYS = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

// The arrow keys move the viewer only. Page level key listeners (the
// projects card stack listens on document) would otherwise act on them too
// and swap the content behind, closing the viewer mid browse
function keepKeysInViewer(event: KeyboardEvent<HTMLElement>) {
  if (NAVIGATION_KEYS.has(event.key)) {
    event.nativeEvent.stopImmediatePropagation();
  }
}

/**
 * The full screen view for a SiteLightbox. Swipe or use the arrow keys to
 * move between images, pinch, scroll or press + and - to zoom, and pull
 * down, press Escape or use the close button to close.
 */
export function LightboxViewer({
  images,
  label,
}: {
  images: LightboxImage[];
  /** Names the viewer for screen readers */
  label: string;
}) {
  const { sizes, record } = useLightboxSizes();
  const host = useLightboxHost();
  const many = images.length > 1;
  const hostProps = host
    ? { "data-vaul-no-drag": "", onPointerDown: keepPressInViewer }
    : {};

  return (
    <Lightbox.Portal
      className="[--lb-ease:cubic-bezier(0.16,1,0.3,1)]"
      container={host ?? undefined}
    >
      {/* pointer-events-auto: a modal behind may have switched them off on body */}
      <Lightbox.Backdrop
        {...hostProps}
        className={cn(
          "pointer-events-auto fixed inset-0 z-[1000] bg-background opacity-0",
          "transition-opacity duration-[var(--lightbox-pull-snap-duration,var(--lightbox-vt-duration,360ms))]",
          "ease-[var(--lightbox-pull-snap-easing,var(--lb-ease))]",
          "data-open:opacity-[calc(1_-_var(--lightbox-pull-progress,0)*0.6)] data-open:starting:opacity-0",
          "data-pulling:transition-none"
        )}
      />
      <Lightbox.Content
        {...hostProps}
        aria-label={label}
        className={cn(
          "group/lb pointer-events-auto fixed inset-0 z-[1000] flex flex-col overscroll-contain text-foreground opacity-0 outline-none",
          "transition-opacity duration-[var(--lightbox-vt-duration,360ms)] ease-(--lb-ease)",
          "data-open:opacity-100 data-open:starting:opacity-0",
          "[--lb-inset-bottom:calc(4.5rem_+_env(safe-area-inset-bottom,0px))] [--lb-inset-inline:0px] [--lb-inset-top:calc(4rem_+_env(safe-area-inset-top,0px))]",
          "md:[--lb-inset-bottom:5rem] md:[--lb-inset-inline:5rem] md:[--lb-inset-top:4.5rem]"
        )}
        onKeyDown={keepKeysInViewer}
      >
        <div
          className={cn(
            "absolute end-3 top-[calc(0.75rem_+_env(safe-area-inset-top,0px))] z-[3] flex gap-2",
            gestureHideClass,
            "max-md:group-data-zoomed/lb:invisible max-md:group-data-zoomed/lb:opacity-0"
          )}
        >
          <Lightbox.ZoomOut
            aria-label="Zoom out"
            className={cn(controlClass, "max-md:hidden")}
          >
            <ZoomOut />
          </Lightbox.ZoomOut>
          <Lightbox.ZoomIn
            aria-label="Zoom in"
            className={cn(controlClass, "max-md:hidden")}
          >
            <ZoomIn />
          </Lightbox.ZoomIn>
          <Lightbox.Close aria-label="Close" className={controlClass}>
            <X />
          </Lightbox.Close>
        </div>

        <Lightbox.Slides
          aria-label="Images"
          aria-roledescription="carousel"
          className="flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, index) => {
            const width = image.width ?? sizes[image.id]?.width;
            const height = image.height ?? sizes[image.id]?.height;
            return (
              <Lightbox.Slide
                className="h-full min-w-full flex-[0_0_100%] px-(--lb-inset-inline) pt-(--lb-inset-top) pb-(--lb-inset-bottom)"
                key={image.id}
              >
                <Lightbox.Item
                  aria-label={`${index + 1} of ${images.length}`}
                  aria-roledescription="slide"
                  caption={image.caption}
                  index={index}
                  itemId={image.id}
                >
                  <Lightbox.Zoom maxZoom={4}>
                    <Lightbox.Media
                      className="overflow-hidden md:rounded-lg [&_img]:select-none"
                      height={height}
                      width={width}
                    >
                      {/* biome-ignore lint/performance/noImgElement: ramka sizes and zooms the plain image */}
                      {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: onLoad only measures the image */}
                      <img
                        alt={image.alt}
                        draggable={false}
                        height={height}
                        loading="eager"
                        onLoad={(event) =>
                          record(image.id, event.currentTarget)
                        }
                        src={image.src}
                        width={width}
                      />
                    </Lightbox.Media>
                  </Lightbox.Zoom>
                </Lightbox.Item>
              </Lightbox.Slide>
            );
          })}
        </Lightbox.Slides>

        {many && (
          <>
            <Lightbox.Previous
              aria-label="Previous image"
              className={cn(
                controlClass,
                "absolute start-4 top-1/2 z-[2] -translate-y-1/2 max-md:hidden",
                gestureHideClass
              )}
            >
              <ChevronLeft />
            </Lightbox.Previous>
            <Lightbox.Next
              aria-label="Next image"
              className={cn(
                controlClass,
                "absolute end-4 top-1/2 z-[2] -translate-y-1/2 max-md:hidden",
                gestureHideClass
              )}
            >
              <ChevronRight />
            </Lightbox.Next>
          </>
        )}

        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 z-[1] flex min-h-(--lb-inset-bottom) flex-col items-center justify-center gap-1 px-4 pb-[env(safe-area-inset-bottom,0px)] text-center",
            gestureHideClass,
            zoomHideClass
          )}
        >
          <Lightbox.Caption className="pointer-events-auto block max-w-full select-text truncate font-medium text-foreground text-sm" />
          {many && (
            <Lightbox.Counter className="text-muted-foreground text-xs tabular-nums">
              {({ current, total }) => `${current} of ${total}`}
            </Lightbox.Counter>
          )}
        </div>
      </Lightbox.Content>
    </Lightbox.Portal>
  );
}
