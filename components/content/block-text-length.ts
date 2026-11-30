import React from "react";
import type { Block } from "@/lib/blocks";
import { blockSpeechText } from "@/lib/speech-text";

export function useBlockCharOffset(
  blocks: Block[],
  targetBlockId: string
): number {
  return React.useMemo(() => {
    let offset = 0;
    for (const block of blocks) {
      if (block.id === targetBlockId) break;
      offset += getBlockTextLength(block);
    }
    return offset;
  }, [blocks, targetBlockId]);
}

/** Characters the blog player reads for a block, so the highlight lines up */
export const getBlockTextLength = (block: Block) =>
  blockSpeechText(block).length;
