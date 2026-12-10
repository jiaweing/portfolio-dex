"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import {
  ImageLightboxGroup,
  ImageLightboxTrigger,
  triggerImageClass,
} from "@/registry/jiaweing/image-lightbox/image-lightbox";

interface ProjectGalleryProps {
  images: string[];
}

export default function ProjectGallery({ images }: ProjectGalleryProps) {
  const [mainApi, setMainApi] = useState<CarouselApi>();
  // Re-renders the dots when the carousel moves
  const [, setCurrent] = useState(0);

  useEffect(() => {
    if (!mainApi) {
      return;
    }

    setCurrent(mainApi.selectedScrollSnap());

    mainApi.on("select", () => {
      setCurrent(mainApi.selectedScrollSnap());
    });
  }, [mainApi]);

  // Common dot indicator logic
  const renderDots = (
    targetApi: CarouselApi | undefined,
    activeIndex: number,
    className?: string
  ) => {
    if (!images || images.length <= 1) return null;

    return (
      <div className={cn("mt-4 flex justify-center gap-2", className)}>
        {images.map((_, index) => (
          <button
            aria-label={`Go to slide ${index + 1}`}
            className={cn(
              "h-2 w-2 rounded-full shadow-sm transition-all duration-300",
              activeIndex === index
                ? "w-6 bg-primary" // Active dot is wider
                : "bg-muted-foreground/30 hover:bg-muted-foreground/50",
              className?.includes("text-white") &&
                (activeIndex === index
                  ? "bg-white drop-shadow-[0_0_4px_rgba(0,0,0,0.5)]"
                  : "bg-white/50 drop-shadow-[0_0_2px_rgba(0,0,0,0.5)] hover:bg-white/80")
            )}
            key={index}
            onClick={() => targetApi?.scrollTo(index)}
          />
        ))}
      </div>
    );
  };

  if (!images || images.length === 0) {
    return null;
  }

  return (
    <ImageLightboxGroup
      items={images.map((url, index) => ({
        id: String(index),
        src: url,
        alt: `Project Image ${index + 1}`,
      }))}
      // The carousel follows the viewer, so closing lands on the same image
      onIndexChange={(index) => mainApi?.scrollTo(index, true)}
    >
      <div className="group relative">
        <Carousel
          className="w-full"
          opts={{
            loop: true,
            align: "start",
          }}
          setApi={setMainApi}
        >
          <CarouselContent>
            {images.map((url, index) => (
              <CarouselItem key={index}>
                <ImageLightboxTrigger
                  className="relative aspect-video w-full rounded-2xl"
                  itemId={String(index)}
                >
                  {({ imageRef }) => (
                    <Image
                      alt={`Project Image ${index + 1}`}
                      className={cn("object-cover", triggerImageClass)}
                      fill
                      priority={index === 0}
                      ref={imageRef}
                      src={url}
                      unoptimized
                    />
                  )}
                </ImageLightboxTrigger>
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

        {/* Main Dots */}
        {renderDots(mainApi, mainApi?.selectedScrollSnap() || 0)}
      </div>
    </ImageLightboxGroup>
  );
}
