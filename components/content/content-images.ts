import type { LightboxImage } from "@/components/lightbox/site-lightbox";
import type { Block } from "@/lib/blocks";

type ImageBlock = Extract<Block, { type: "image" }>;

export function imageUrlOf(block: ImageBlock): string {
  if (block.image.type === "external") {
    return block.image.external.url;
  }
  if (block.image.type === "file") {
    return block.image.file.url;
  }
  return "";
}

export function imageCaptionOf(block: ImageBlock): string {
  return block.image.caption?.[0]?.plain_text || "";
}

/** Every image on the page in reading order, nested ones included */
export function collectImages(blocks: Block[]): LightboxImage[] {
  const images: LightboxImage[] = [];
  const visit = (list: Block[]) => {
    for (const block of list) {
      if (block.type === "image") {
        const src = imageUrlOf(block);
        const caption = imageCaptionOf(block);
        if (src) {
          images.push({
            id: block.id,
            src,
            alt: caption || "Image",
            caption: caption || undefined,
          });
        }
      }
      if (block.children) {
        visit(block.children);
      }
    }
  };
  visit(blocks);
  return images;
}
