import { ImageLightbox } from "@/registry/jiaweing/image-lightbox/image-lightbox";

export default function ImageLightboxDemo() {
  return (
    <div className="w-full max-w-sm">
      <ImageLightbox
        alt="A printed poster of a sun over mountains"
        caption="Pinch, scroll or use the buttons to zoom, then drag to look around."
        height={800}
        src="/images/components/poster.svg"
        width={1200}
      />
    </div>
  );
}
