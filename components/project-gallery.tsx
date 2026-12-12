"use client";

import { ZoomInAreaIcon as ZoomIn } from "hugeicons-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { LightboxViewer } from "@/components/lightbox/lightbox-viewer";
import {
  LightboxTrigger,
  SiteLightbox,
} from "@/components/lightbox/site-lightbox";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";

interface ProjectGalleryProps {
  images: string[];
}

export default function ProjectGallery({ images }: ProjectGalleryProps) {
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

  if (!images || images.length === 0) {
    return null;
  }

  const items = images.map((src, index) => ({
    id: `project-image-${index}`,
    src,
    alt: `Project image ${index + 1}`,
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
                        <Image
                          {...thumb}
                          alt={item.alt}
                          className="object-cover transition-transform duration-700 ease-in-out group-hover/image:scale-105"
                          fill
                          priority={index === 0}
                          src={item.src}
                          unoptimized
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
            {images.length > 1 && (
              <>
                <CarouselPrevious className="left-4 opacity-0 transition-opacity group-hover:opacity-100" />
                <CarouselNext className="right-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </>
            )}
          </Carousel>

          {images.length > 1 && (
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
