"use client";

import { ZoomInAreaIcon as ZoomIn } from "hugeicons-react";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { LightboxViewer } from "@/components/lightbox/lightbox-viewer";
import {
  LightboxTrigger,
  SiteLightbox,
  type ThumbProps,
} from "@/components/lightbox/site-lightbox";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import type { ProjectPhoto } from "@/lib/site-shots";
import { cn } from "@/lib/utils";

interface ProjectGalleryProps {
  photos: ProjectPhoto[];
}

interface GalleryItem {
  id: string;
  alt: string;
  light: string;
  dark?: string;
}

// One picture. A site photo with dark colours comes as two, swapped with the
// theme through CSS so nothing flashes on load; the viewer grows out of the
// one on show, so that one gets its measuring props.
function GalleryPicture({
  item,
  isDark,
  isFirst,
  thumb,
}: {
  item: GalleryItem;
  isDark: boolean;
  isFirst: boolean;
  thumb: ThumbProps;
}) {
  // Kept at the top: a photo of a site is a little taller than the frame,
  // and its header would otherwise be cut in half
  const className =
    "object-cover object-top transition-transform duration-700 ease-in-out group-hover/image:scale-105";
  if (!item.dark) {
    return (
      <Image
        {...thumb}
        alt={item.alt}
        className={className}
        fill
        priority={isFirst}
        src={item.light}
        unoptimized
      />
    );
  }
  // Both load lazily: the browser then fetches only the one on show
  return (
    <>
      <Image
        {...(isDark ? {} : thumb)}
        alt={item.alt}
        className={cn(className, "dark:hidden")}
        fill
        src={item.light}
        unoptimized
      />
      <Image
        {...(isDark ? thumb : {})}
        alt={item.alt}
        className={cn(className, "hidden dark:block")}
        fill
        src={item.dark}
        unoptimized
      />
    </>
  );
}

export default function ProjectGallery({ photos }: ProjectGalleryProps) {
  const isDark = useTheme().resolvedTheme === "dark";
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) {
      return;
    }
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  if (photos.length === 0) {
    return null;
  }

  const items = photos.map((photo, index) => ({
    id: `project-image-${index}`,
    light: photo.light,
    dark: photo.dark,
    alt: photo.label ?? `Project image ${index + 1}`,
    // The viewer shows the same picture as the carousel
    src: (isDark && photo.dark) || photo.light,
  }));

  return (
    // Moving in the viewer moves the carousel too, so closing lands on the
    // image you were looking at
    <SiteLightbox onIndexChange={(index) => api?.scrollTo(index, true)}>
      <div className="space-y-4">
        <div className="group relative">
          <Carousel
            className="w-full"
            opts={{
              loop: true,
              align: "start",
            }}
            setApi={setApi}
          >
            <CarouselContent>
              {items.map((item, index) => (
                <CarouselItem key={item.id}>
                  <LightboxTrigger
                    className="group/image relative aspect-video w-full overflow-hidden rounded-2xl"
                    itemId={item.id}
                    label={`View ${item.alt.toLowerCase()} full screen`}
                  >
                    {(thumb) => (
                      <>
                        <GalleryPicture
                          isDark={isDark}
                          isFirst={index === 0}
                          item={item}
                          thumb={thumb}
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-colors group-hover/image:bg-black/10 group-hover/image:opacity-100">
                          <ZoomIn className="h-12 w-12 text-white drop-shadow-md" />
                        </span>
                      </>
                    )}
                  </LightboxTrigger>
                </CarouselItem>
              ))}
            </CarouselContent>
            {items.length > 1 && (
              <>
                <CarouselPrevious className="left-4 opacity-0 transition-opacity group-hover:opacity-100" />
                <CarouselNext className="right-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </>
            )}
          </Carousel>

          {items.length > 1 && (
            <div className="mt-4 flex justify-center gap-2">
              {items.map((item, index) => (
                <button
                  aria-label={`Go to slide ${index + 1}`}
                  className={cn(
                    "h-2 w-2 rounded-full shadow-sm transition-all duration-300",
                    current === index
                      ? "w-6 bg-primary"
                      : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  )}
                  key={item.id}
                  onClick={() => api?.scrollTo(index)}
                  type="button"
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <LightboxViewer images={items} label="Project images" />
    </SiteLightbox>
  );
}
