"use client";

import { ContentBlock } from "@/components/content/ContentBlock";
import { collectImages } from "@/components/content/content-images";
import { LightboxViewer } from "@/components/lightbox/lightbox-viewer";
import { SiteLightbox } from "@/components/lightbox/site-lightbox";
import type { Block } from "@/lib/blocks";

interface ContentRendererProps {
  blocks: Block[];
  highlightedCodeMap?: Record<string, string>;
}

// Runs of list items render inside one list element
const LISTS = {
  numbered_list_item: {
    Tag: "ol",
    className: "my-4 ml-1 list-decimal space-y-1",
  },
  bulleted_list_item: { Tag: "ul", className: "my-4 ml-1 list-disc space-y-1" },
} as const;

type ListItemType = keyof typeof LISTS;

type BlockGroup =
  | { list: ListItemType; blocks: Block[] }
  | { list: null; blocks: [Block] };

const listOf = (block: Block): ListItemType | null =>
  block.type === "numbered_list_item" || block.type === "bulleted_list_item"
    ? block.type
    : null;

function groupBlocks(blocks: Block[]): BlockGroup[] {
  const groups: BlockGroup[] = [];
  for (const block of blocks) {
    const list = listOf(block);
    const last = groups[groups.length - 1];
    if (list && last?.list === list) {
      last.blocks.push(block);
    } else if (list) {
      groups.push({ list, blocks: [block] });
    } else {
      groups.push({ list: null, blocks: [block] });
    }
  }
  return groups;
}

export function ContentRenderer({
  blocks,
  highlightedCodeMap,
}: ContentRendererProps) {
  const renderBlock = (block: Block) => (
    <div data-block-id={block.id} key={block.id}>
      <ContentBlock
        allBlocks={blocks}
        block={block}
        highlightedCodeMap={highlightedCodeMap}
      />
    </div>
  );

  // One viewer for the whole page, so you can move from image to image
  const images = collectImages(blocks);

  return (
    <SiteLightbox>
      <div className="prose dark:prose-invert max-w-none">
        {groupBlocks(blocks).map((group, i) => {
          if (!group.list) {
            return renderBlock(group.blocks[0]);
          }
          const { Tag, className } = LISTS[group.list];
          return (
            <Tag className={className} key={i}>
              {group.blocks.map(renderBlock)}
            </Tag>
          );
        })}
      </div>
      {images.length > 0 && (
        <LightboxViewer images={images} label="Image viewer" />
      )}
    </SiteLightbox>
  );
}
