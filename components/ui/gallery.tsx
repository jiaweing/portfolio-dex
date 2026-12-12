"use client";

import { motion, useMotionValue } from "framer-motion";
import Image, { type ImageProps } from "next/image";
import { forwardRef, type Ref, useEffect, useRef, useState } from "react";
import { LightboxViewer } from "@/components/lightbox/lightbox-viewer";
import {
  type LightboxImage,
  LightboxTrigger,
  SiteLightbox,
} from "@/components/lightbox/site-lightbox";
import { cn } from "@/lib/utils";
import "./gallery.css";

// Separate layout data from content
const layout = [
  {
    id: 1,
    order: 0,
    x: "-375px",
    y: "15px",
    zIndex: 60,
    direction: "left" as Direction,
  },
  {
    id: 2,
    order: 1,
    x: "-225px",
    y: "38px",
    zIndex: 50,
    direction: "left" as Direction,
  },
  {
    id: 3,
    order: 2,
    x: "-75px",
    y: "8px",
    zIndex: 40,
    direction: "right" as Direction,
  },
  {
    id: 4,
    order: 3,
    x: "75px",
    y: "25px",
    zIndex: 30,
    direction: "right" as Direction,
  },
  {
    id: 5,
    order: 4,
    x: "225px",
    y: "42px",
    zIndex: 20,
    direction: "left" as Direction,
  },
  {
    id: 6,
    order: 5,
    x: "375px",
    y: "12px",
    zIndex: 10,
    direction: "right" as Direction,
  },
];

// The fan is six 220px photos set 150px apart, 970px from edge to edge. On
// a screen narrower than that plus a margin for the tilt and the hover
// grow, the whole fan shrinks to fit, so it never pushes the page sideways
const FAN_WIDTH = 970;
const FAN_MARGIN = 64;
const FAN_HEIGHT = 350;
/** Where the page wheel shows (Tailwind lg), and how much of the left edge
    its labels take */
const NAV_FROM = 1024;
const NAV_CLEAR = 150;

// Each photo opens full screen, so the viewer needs its real size
const PHOTO_SIZES: Record<string, { width: number; height: number }> = {
  "/images/gallery/0.JPG": { width: 1600, height: 1067 },
  "/images/gallery/1.JPG": { width: 1067, height: 1600 },
  "/images/gallery/2.JPG": { width: 1067, height: 1600 },
  "/images/gallery/3.JPG": { width: 1200, height: 1600 },
  "/images/gallery/4.JPG": { width: 1200, height: 1600 },
  "/images/gallery/5.JPG": { width: 1600, height: 1067 },
};

const imageSources = Object.keys(PHOTO_SIZES);

const photoId = (src: string) => `gallery-${imageSources.indexOf(src)}`;

// A pointer that travels further than this at any point during a press was
// dragging the photo, not clicking it
const DRAG_SLOP = 6;

export const PhotoGallery = ({
  animationDelay = 0.5,
}: {
  animationDelay?: number;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [photos, setPhotos] = useState<any[]>([]);
  const [fanScale, setFanScale] = useState(1);

  useEffect(() => {
    const fit = () => {
      const width = document.documentElement.clientWidth;
      // From lg up the page wheel sits on the left edge, so the fan keeps
      // clear of it on both sides (it is centred) and no photo lies under it
      const side = width >= NAV_FROM ? NAV_CLEAR : FAN_MARGIN / 2;
      setFanScale(Math.min(1, (width - side * 2) / FAN_WIDTH));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    // Shuffle images on mount
    const shuffledImages = imageSources.toSorted(() => Math.random() - 0.5);

    // Combine layout with shuffled images
    const combinedPhotos = layout.map((item, index) => ({
      ...item,
      src: shuffledImages[index],
    }));

    setPhotos(combinedPhotos);

    // First make the container visible with a fade-in
    const visibilityTimer = setTimeout(() => {
      setIsVisible(true);
    }, animationDelay * 1000);

    // Then start the photo animations after a short delay
    const animationTimer = setTimeout(
      () => {
        setIsLoaded(true);
      },
      (animationDelay + 0.4) * 1000
    ); // Add 0.4s for the opacity transition

    return () => {
      clearTimeout(visibilityTimer);
      clearTimeout(animationTimer);
    };
  }, [animationDelay]);

  // Animation variants for the container
  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1, // Reduced from 0.3 to 0.1 since we already have the fade-in delay
      },
    },
  };

  // Animation variants for each photo
  const photoVariants = {
    hidden: () => ({
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      // Keep the same z-index throughout animation
    }),
    visible: (custom: { x: any; y: any; order: number }) => ({
      x: custom.x,
      y: custom.y,
      rotate: 0, // No rotation
      scale: 1,
      transition: {
        type: "spring",
        stiffness: 70,
        damping: 12,
        mass: 1,
        delay: custom.order * 0.15, // Explicit delay based on order
      } as const,
    }),
  };

  if (photos.length === 0) return null; // Wait for hydration/shuffle

  // The viewer walks through the photos in the order they show
  const viewerImages: LightboxImage[] = photos.map((photo, index) => ({
    id: photoId(photo.src),
    src: photo.src,
    alt: `Photo ${index + 1} of ${photos.length}`,
    ...PHOTO_SIZES[photo.src],
  }));

  return (
    <>
      {/* Mobile Grid Layout */}
      <SiteLightbox>
        <div className="grid grid-cols-2 gap-x-4 gap-y-0 px-4 pb-24 md:hidden">
          {photos.map((photo, index) => (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "photo-slot relative -mb-12",
                index % 2 === 0
                  ? "translate-x-2 rotate-[-4deg]"
                  : "-translate-x-2 translate-y-8 rotate-[4deg]"
              )}
              initial={{ opacity: 0, y: 20 }}
              key={photo.id}
              style={{ zIndex: photo.zIndex }}
              transition={{ delay: photo.order * 0.1 }}
            >
              <Photo
                alt="Gallery photo"
                className="aspect-[4/5] w-full"
                direction={photo.direction}
                height="auto"
                itemId={photoId(photo.src)}
                label={`View photo ${index + 1} full screen`}
                sizes="60vw"
                src={photo.src}
                width="115%"
              />
            </motion.div>
          ))}
        </div>
        <LightboxViewer images={viewerImages} label="Photo gallery" />
      </SiteLightbox>

      {/* Desktop Scattered Layout */}
      <SiteLightbox>
        <div className="relative mt-4 hidden md:block">
          <div
            className="relative mb-8 w-full items-center justify-center lg:flex"
            style={{ height: FAN_HEIGHT * fanScale }}
          >
            <motion.div
              animate={{ opacity: isVisible ? 1 : 0 }}
              className="relative mx-auto flex w-full max-w-7xl justify-center"
              initial={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <motion.div
                animate={isLoaded ? "visible" : "hidden"}
                className="relative flex w-full justify-center"
                initial="hidden"
                variants={containerVariants}
              >
                <div
                  className="relative h-[220px] w-[220px] origin-top"
                  style={{ scale: fanScale }}
                >
                  {/* Render photos in reverse order so that higher z-index photos are rendered later in the DOM */}
                  {photos.toReversed().map((photo) => (
                    <motion.div
                      className="photo-slot absolute top-0 left-0"
                      custom={{
                        x: photo.x,
                        y: photo.y,
                        order: photo.order,
                      }}
                      key={photo.id} // Apply z-index directly in style
                      style={{ zIndex: photo.zIndex }}
                      variants={photoVariants}
                    >
                      <Photo
                        alt="Gallery photo"
                        direction={photo.direction}
                        height={220}
                        itemId={photoId(photo.src)}
                        label={`View photo ${photo.order + 1} full screen`}
                        sizes="264px"
                        src={photo.src}
                        width={220}
                      />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
        <LightboxViewer images={viewerImages} label="Photo gallery" />
      </SiteLightbox>
    </>
  );
};

function getRandomNumberInRange(min: number, max: number): number {
  if (min >= max) {
    throw new Error("Min value should be less than max value");
  }
  return Math.random() * (max - min) + min;
}

const MotionImage = motion(
  forwardRef(function MotionImage(
    props: ImageProps,
    ref: Ref<HTMLImageElement>
  ) {
    return <Image ref={ref} {...props} />;
  })
);

type Direction = "left" | "right";

export const Photo = ({
  src,
  alt,
  className,
  direction,
  width,
  height,
  sizes,
  itemId,
  label,
}: {
  src: string;
  alt: string;
  className?: string;
  direction?: Direction;
  width: number | string;
  height: number | string;
  /** How wide the photo shows, so the browser fetches no bigger a file */
  sizes: string;
  /** Opens the photo in the surrounding SiteLightbox when set */
  itemId?: string;
  /** Names the button that opens it */
  label?: string;
}) => {
  const [rotation, setRotation] = useState<number>(0);
  const x = useMotionValue(0); // Set initial to 0 since we control layout differently
  const y = useMotionValue(0);
  const pressedAt = useRef<{ x: number; y: number; travel: number } | null>(
    null
  );
  // In the hand, from the press until it has slid to a stop: gallery.css
  // brings it, and its whole zone, up over the rest of the page meanwhile
  const [isHeld, setHeld] = useState(false);
  const isDragging = useRef(false);
  const letGo = () => {
    if (!isDragging.current) {
      setHeld(false);
    }
  };

  useEffect(() => {
    // Only apply rotation on desktop or if specifically requested (checking strictly if direction is present to imply desktop context might be enough, but media query is safer for rotation behavior if desired)
    // For now, keeping rotation logic but preventing it from breaking layout
    const randomRotation =
      getRandomNumberInRange(1, 4) * (direction === "left" ? -1 : 1);
    setRotation(randomRotation);
  }, [direction]);

  function handleMouse(event: {
    currentTarget: { getBoundingClientRect: () => any };
    clientX: number;
    clientY: number;
    // ...
  }) {
    // Only enable raw drag interaction if we are in absolute mode?
    // The current implementation uses direct x/y motion values.
    // For mobile static grid, we might want to disable this specific specialized drag logic or just let it be.
    // For simplicity, we keep it but it might feel weird in a grid.
    // Actually, in the grid, the container constraints are different.
    // Let's keep it safe.
    // NOTE: In the grid layout, we rely on standard flow.
  }

  // Simplified mouse handlers for brevity in replacement, essentially keeping logic but ensuring Typescript is happy with width/height

  return (
    <motion.div
      animate={{ rotate: rotation }}
      // Only enable drag if direction is passed (implies desktop scattered mode)
      className={cn(
        className,
        "relative mx-auto shrink-0",
        // Only show grab cursor if it's meant to be interactive?
        "cursor-grab active:cursor-grabbing"
      )}
      data-photo-held={isHeld ? "" : undefined}
      drag={!!direction}
      // REMOVED constraints to allow free drag on desktop (when direction is present)
      dragConstraints={
        direction ? undefined : { left: 0, right: 0, top: 0, bottom: 0 }
      }
      initial={{ rotate: 0 }}
      onClickCapture={(event) => {
        const press = pressedAt.current;
        pressedAt.current = null;
        // detail is 0 for a click from the keyboard, which never drags
        if (press && event.detail > 0 && press.travel > DRAG_SLOP) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
      onDragEnd={() => {
        // Should the slide never report its end, it still lets go
        window.setTimeout(() => {
          isDragging.current = false;
          setHeld(false);
        }, 1500);
      }}
      onDragStart={() => {
        isDragging.current = true;
      }}
      onDragTransitionEnd={() => {
        isDragging.current = false;
        setHeld(false);
      }}
      onPointerCancel={letGo}
      onPointerDownCapture={(event) => {
        pressedAt.current = { x: event.clientX, y: event.clientY, travel: 0 };
        setHeld(true);
      }}
      // The furthest the pointer got, so a drag that comes back still counts
      onPointerMoveCapture={(event) => {
        const press = pressedAt.current;
        if (press) {
          press.travel = Math.max(
            press.travel,
            Math.hypot(event.clientX - press.x, event.clientY - press.y)
          );
        }
      }}
      onPointerUp={letGo}
      style={{
        width,
        height,
        // Remove hardcoded perspective/transform for grid items to flow naturally
      }}
      whileDrag={direction ? { scale: 1.1, zIndex: 9999 } : undefined}
      // A drag ends in a click too; only a real click opens the photo
      whileHover={
        direction
          ? {
              scale: 1.1,
              rotateZ: 2 * (direction === "left" ? -1 : 1),
              zIndex: 9999,
            }
          : undefined
      }
      whileTap={direction ? { scale: 1.2, zIndex: 9999 } : undefined}
    >
      {itemId ? (
        <LightboxTrigger
          className="relative h-full w-full overflow-hidden rounded-3xl"
          itemId={itemId}
          label={label ?? alt}
        >
          {(thumb) => (
            <Image
              {...thumb}
              alt={alt}
              className="rounded-3xl object-cover"
              draggable={false}
              fill
              sizes={sizes}
              src={src}
            />
          )}
        </LightboxTrigger>
      ) : (
        <div className="relative h-full w-full overflow-hidden rounded-3xl">
          <Image
            alt={alt}
            className="rounded-3xl object-cover"
            draggable={false}
            fill
            sizes={sizes}
            src={src}
          />
        </div>
      )}
    </motion.div>
  );
};
