"use client";

import { Minus, Plus, RotateCcw, X } from "lucide-react";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface Point {
  x: number;
  y: number;
}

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
  /** How much each button press or wheel tick zooms */
  zoomStep?: number;
  /** Labels for the controls, for other languages */
  labels?: Partial<Record<"zoomIn" | "zoomOut" | "reset" | "close", string>>;
}

const DEFAULT_LABELS = {
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  reset: "Reset zoom",
  close: "Close image preview",
};

const controlClass =
  "inline-flex size-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

/**
 * A thumbnail that opens the full image over the page. Zoom with the
 * buttons or the mouse wheel, then drag to look around. Escape or a click
 * on the backdrop closes it.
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
  zoomStep = 0.25,
  labels: labelsProp,
}: ImageLightboxProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const dragStart = useRef<Point>({ x: 0, y: 0 });

  const reset = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const zoomBy = useCallback(
    (delta: number) => {
      setZoom((current) => {
        const next = Math.min(maxZoom, Math.max(1, current + delta));
        if (next === 1) {
          setOffset({ x: 0, y: 0 });
        }
        return next;
      });
    },
    [maxZoom]
  );

  // The wheel needs a non-passive listener so the page does not scroll
  useEffect(() => {
    if (!stage) {
      return;
    }
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      zoomBy(event.deltaY > 0 ? -zoomStep : zoomStep);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [stage, zoomBy, zoomStep]);

  // Every close starts the next open at the fitted size
  const changeOpen = (next: boolean) => {
    setOpen(next);
    if (!next) {
      reset();
      setDragging(false);
    }
  };

  const startDrag = (point: Point) => {
    if (zoom <= 1) {
      return;
    }
    setDragging(true);
    dragStart.current = { x: point.x - offset.x, y: point.y - offset.y };
  };

  const moveDrag = (point: Point) => {
    if (!dragging || zoom <= 1) {
      return;
    }
    setOffset({
      x: point.x - dragStart.current.x,
      y: point.y - dragStart.current.y,
    });
  };

  const stopDrag = () => setDragging(false);

  return (
    <>
      <button
        className={cn(
          "group relative block w-full cursor-zoom-in overflow-hidden rounded-lg focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
          triggerClassName
        )}
        data-slot="image-lightbox-trigger"
        onClick={() => setOpen(true)}
        type="button"
      >
        {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
        <img
          alt={alt}
          className={cn(
            "h-auto w-full rounded-lg transition-transform duration-300 group-hover:scale-[1.01]",
            className
          )}
          height={height}
          src={thumbnailSrc ?? src}
          width={width}
        />
      </button>

      <Dialog onOpenChange={changeOpen} open={open}>
        <DialogContent
          className="inset-0 top-0 left-0 block h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 rounded-none border-none bg-background/95 p-0 shadow-none ring-0 backdrop-blur-xs sm:max-w-none"
          data-slot="image-lightbox"
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">
            {alt || "Image preview"}
          </DialogTitle>

          <div className="absolute top-3 right-3 z-30 flex items-center gap-2 sm:top-4 sm:right-4">
            <div className="flex items-center gap-1 rounded-full bg-background/80 p-1 shadow-md backdrop-blur-sm">
              <button
                aria-label={labels.zoomOut}
                className={controlClass}
                disabled={zoom <= 1}
                onClick={() => zoomBy(-zoomStep)}
                type="button"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-12 text-center font-medium text-xs tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                aria-label={labels.zoomIn}
                className={controlClass}
                disabled={zoom >= maxZoom}
                onClick={() => zoomBy(zoomStep)}
                type="button"
              >
                <Plus className="size-4" />
              </button>
              <button
                aria-label={labels.reset}
                className={controlClass}
                onClick={reset}
                type="button"
              >
                <RotateCcw className="size-4" />
              </button>
            </div>
            <button
              aria-label={labels.close}
              className={cn(
                controlClass,
                "size-10 bg-background/80 shadow-md backdrop-blur-sm"
              )}
              onClick={() => changeOpen(false)}
              type="button"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* biome-ignore lint/a11y/noNoninteractiveElementInteractions: pointer only; Escape and the close button cover keyboards */}
          {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer only; Escape and the close button cover keyboards */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes the dialog */}
          <div
            className={cn(
              "flex h-full w-full flex-col items-center justify-center gap-3 overflow-hidden p-4 pt-20 sm:p-8 sm:pt-24",
              zoom > 1 && "touch-none"
            )}
            onClick={(event) => {
              // Only a click on the backdrop itself closes it
              if (event.target === event.currentTarget) {
                changeOpen(false);
              }
            }}
            onMouseDown={(event) =>
              startDrag({ x: event.clientX, y: event.clientY })
            }
            onMouseLeave={stopDrag}
            onMouseMove={(event) =>
              moveDrag({ x: event.clientX, y: event.clientY })
            }
            onMouseUp={stopDrag}
            onTouchEnd={stopDrag}
            onTouchMove={(event) => {
              const touch = event.touches[0];
              if (touch) {
                moveDrag({ x: touch.clientX, y: touch.clientY });
              }
            }}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              if (touch) {
                startDrag({ x: touch.clientX, y: touch.clientY });
              }
            }}
            ref={setStage}
          >
            {/* biome-ignore lint/performance/noImgElement: works outside Next.js too */}
            <img
              alt={alt}
              className={cn(
                "h-auto max-h-full w-auto max-w-full select-none object-contain transition-transform duration-150",
                zoom > 1 && "cursor-grab",
                dragging && "cursor-grabbing transition-none"
              )}
              draggable={false}
              height={height}
              src={src}
              style={{
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
              }}
              width={width}
            />
            {caption ? (
              <div className="max-w-prose text-center text-muted-foreground text-sm">
                {caption}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { ImageLightbox, type ImageLightboxProps };
