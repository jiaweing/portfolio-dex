"use client";

// biome-ignore lint/performance/noNamespaceImport: ramka ships its parts as one namespace (Lightbox.Root, Lightbox.Trigger and so on)
import * as Lightbox from "@ramka/react/lightbox";
import { X, ZoomIn, ZoomOut } from "lucide-react";
import {
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface ImageLightboxProps {
  src: string;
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
  /** Shown under the full image */
  caption?: ReactNode;
  /** Largest zoom, where 1 is the fitted size */
  maxZoom?: number;
  /** How much each button press or + and - key multiplies the zoom */
  zoomStep?: number;
  /** Labels for the controls, for other languages */
  labels?: Partial<
    Record<"open" | "viewer" | "zoomIn" | "zoomOut" | "close", string>
  >;
}

const DEFAULT_LABELS = {
  open: "View full screen",
  viewer: "Image viewer",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  close: "Close",
};

const controlClass = cn(
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full",
  "border border-border bg-background/70 text-foreground shadow-sm backdrop-blur-xl",
  "outline-none transition-[background-color,opacity,scale] duration-150 ease-out",
  "hover:bg-muted active:scale-95",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:opacity-30 [&_svg]:size-4"
);

// Chrome fades in on open and steps aside while the image is pulled to close
const gestureHideClass = cn(
  "visible opacity-100 starting:opacity-0 [transition:opacity_200ms,visibility_0s_linear_0s]",
  "group-data-pulling/lb:invisible group-data-pulling/lb:opacity-0",
  "group-data-pulling/lb:[transition:opacity_200ms,visibility_0s_linear_200ms]",
  "group-data-pull-dismissing/lb:invisible group-data-pull-dismissing/lb:opacity-0 group-data-pull-dismissing/lb:transition-none"
);

const ITEM_ID = "image";

/**
 * A thumbnail that grows into a full screen view, built on ramka. Pinch,
 * scroll, double click or press + and - to zoom, then drag to look around.
 * Escape, the close button or pulling the image down closes it.
 */
function ImageLightbox({
  src,
  alt,
  thumbnailSrc,
  className,
  triggerClassName,
  caption,
  width,
  height,
  maxZoom = 4,
  zoomStep = 2,
  labels: labelsProp,
}: ImageLightboxProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  // Without a width and height, the thumbnail's own size sets the shape
  const [measured, setMeasured] = useState<{ width: number; height: number }>();
  const measure = useCallback((image: HTMLImageElement | null) => {
    if (!(image?.complete && image.naturalWidth)) {
      return;
    }
    const next = { width: image.naturalWidth, height: image.naturalHeight };
    // Keep the old object when nothing changed, so measuring never re-renders
    setMeasured((prev) =>
      prev?.width === next.width && prev?.height === next.height ? prev : next
    );
  }, []);
  // Only the measured shape is trusted, since the thumbnail may be smaller
  const ratio = measured ? measured.width / measured.height : undefined;
  let fullWidth = width ?? measured?.width;
  let fullHeight = height ?? measured?.height;
  if (width !== undefined && height === undefined && ratio) {
    fullHeight = Math.round(width / ratio);
  } else if (height !== undefined && width === undefined && ratio) {
    fullWidth = Math.round(height * ratio);
  }

  return (
    <Lightbox.Root>
      <Lightbox.Trigger
        aria-label={`${labels.open}: ${alt}`}
        className={cn(
          "group relative block w-full cursor-zoom-in overflow-hidden rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
          triggerClassName
        )}
        data-slot="image-lightbox-trigger"
        itemId={ITEM_ID}
      >
        {({ imageRef }) => (
          // biome-ignore lint/performance/noImgElement: works outside Next.js too
          // biome-ignore lint/a11y/noNoninteractiveElementInteractions: onLoad only measures the image
          <img
            alt={alt}
            className={cn(
              "h-auto w-full rounded-lg transition-transform duration-300 group-hover:scale-[1.01]",
              className
            )}
            height={height}
            onLoad={(event: SyntheticEvent<HTMLImageElement>) =>
              measure(event.currentTarget)
            }
            ref={(node) => {
              imageRef(node);
              measure(node);
            }}
            src={thumbnailSrc ?? src}
            width={width}
          />
        )}
      </Lightbox.Trigger>

      <Lightbox.Portal className="[--lb-ease:cubic-bezier(0.16,1,0.3,1)]">
        <Lightbox.Backdrop
          className={cn(
            "pointer-events-auto fixed inset-0 z-50 bg-background opacity-0",
            "transition-opacity duration-[var(--lightbox-pull-snap-duration,var(--lightbox-vt-duration,360ms))]",
            "ease-[var(--lightbox-pull-snap-easing,var(--lb-ease))]",
            "data-open:opacity-[calc(1_-_var(--lightbox-pull-progress,0)*0.6)] data-open:starting:opacity-0",
            "data-pulling:transition-none"
          )}
        />
        <Lightbox.Content
          aria-label={labels.viewer}
          className={cn(
            "group/lb pointer-events-auto fixed inset-0 z-50 flex flex-col overscroll-contain text-foreground opacity-0 outline-none",
            "transition-opacity duration-[var(--lightbox-vt-duration,360ms)] ease-(--lb-ease)",
            "data-open:opacity-100 data-open:starting:opacity-0",
            "[--lb-inset-bottom:calc(4.5rem_+_env(safe-area-inset-bottom,0px))] [--lb-inset-top:calc(4rem_+_env(safe-area-inset-top,0px))]",
            "md:[--lb-inset-bottom:5rem] md:[--lb-inset-top:4.5rem]"
          )}
          data-slot="image-lightbox"
        >
          <div
            className={cn(
              "absolute end-3 top-[calc(0.75rem_+_env(safe-area-inset-top,0px))] z-[3] flex gap-2",
              gestureHideClass
            )}
          >
            <Lightbox.ZoomOut
              aria-label={labels.zoomOut}
              className={cn(controlClass, "max-md:hidden")}
            >
              <ZoomOut />
            </Lightbox.ZoomOut>
            <Lightbox.ZoomIn
              aria-label={labels.zoomIn}
              className={cn(controlClass, "max-md:hidden")}
            >
              <ZoomIn />
            </Lightbox.ZoomIn>
            <Lightbox.Close aria-label={labels.close} className={controlClass}>
              <X />
            </Lightbox.Close>
          </div>

          <Lightbox.Slides
            aria-label={alt}
            aria-roledescription="carousel"
            className="flex-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <Lightbox.Slide className="h-full min-w-full flex-[0_0_100%] px-4 pt-(--lb-inset-top) pb-(--lb-inset-bottom) md:px-12">
              <Lightbox.Item
                aria-roledescription="slide"
                caption={caption}
                index={0}
                itemId={ITEM_ID}
              >
                <Lightbox.Zoom maxZoom={maxZoom} zoomStep={zoomStep}>
                  <Lightbox.Media
                    className="overflow-hidden md:rounded-lg [&_img]:select-none"
                    height={fullHeight}
                    width={fullWidth}
                  >
                    {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
                    <img
                      alt={alt}
                      draggable={false}
                      height={fullHeight}
                      loading="eager"
                      src={src}
                      width={fullWidth}
                    />
                  </Lightbox.Media>
                </Lightbox.Zoom>
              </Lightbox.Item>
            </Lightbox.Slide>
          </Lightbox.Slides>

          {caption ? (
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 z-[1] flex min-h-(--lb-inset-bottom) items-center justify-center px-4 pb-[env(safe-area-inset-bottom,0px)] text-center",
                gestureHideClass,
                "group-data-zoomed/lb:invisible group-data-zoomed/lb:opacity-0"
              )}
            >
              <Lightbox.Caption className="pointer-events-auto line-clamp-3 max-w-prose select-text text-muted-foreground text-sm max-md:line-clamp-2" />
            </div>
          ) : null}
        </Lightbox.Content>
      </Lightbox.Portal>
    </Lightbox.Root>
  );
}

export { ImageLightbox, type ImageLightboxProps };
