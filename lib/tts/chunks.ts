/**
 * The read-aloud text cut into sentence-sized pieces for the voice model.
 * Each piece keeps where it sits in the full text, so the player can move
 * the highlight and the progress bar by it. Pieces stay short because the
 * model only takes about 500 tokens at once and short pieces start sooner.
 */

export interface SpeechChunk {
  /** Where the piece starts in the full text */
  start: number;
  /** Where it ends, exclusive */
  end: number;
  /** What the model is given to say */
  say: string;
}

/** Longest piece in characters: about a 15 second sentence */
export const MAX_CHUNK_CHARS = 240;

/** A sentence ends at . ! ? or … before a space, or at a line break */
const SENTENCE_END = /[.!?…]+["'”’)\]]*(?=\s)|\n+/g;
/** Softer places to cut a long sentence, best first */
const SOFT_BREAKS = [/[,;:)—–] /g, / /g];
const HAS_WORDS = /[\p{L}\p{N}]/u;

/** The places a run of text can be cut, after each sentence end */
function sentenceSpans(text: string): [number, number][] {
  const spans: [number, number][] = [];
  let from = 0;
  for (const match of text.matchAll(SENTENCE_END)) {
    const to = (match.index ?? 0) + match[0].length;
    spans.push([from, to]);
    from = to;
  }
  if (from < text.length) {
    spans.push([from, text.length]);
  }
  return spans;
}

/** The last soft break that keeps a piece within `max`, or a hard cut */
function cutPoint(text: string, start: number, end: number, max: number) {
  const window = text.slice(start, start + max);
  for (const pattern of SOFT_BREAKS) {
    let last = -1;
    for (const match of window.matchAll(pattern)) {
      last = (match.index ?? 0) + match[0].length;
    }
    // Ignore a break so early that it leaves a tiny piece
    if (last > max / 3) {
      return start + last;
    }
  }
  return Math.min(start + max, end);
}

/** A span with its outer spaces dropped, or null when it says nothing */
function trimmed(text: string, start: number, end: number) {
  let s = start;
  let e = end;
  while (s < e && /\s/.test(text[s] ?? "")) s++;
  while (e > s && /\s/.test(text[e - 1] ?? "")) e--;
  return HAS_WORDS.test(text.slice(s, e)) ? ([s, e] as const) : null;
}

/** What the model says for a piece: list marks and table bars go */
export function sayable(piece: string): string {
  return piece
    .replace(/^(?:- |\[ \] )/, "")
    .replace(/ \| /g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export function speechChunks(
  text: string,
  max: number = MAX_CHUNK_CHARS
): SpeechChunk[] {
  const chunks: SpeechChunk[] = [];
  for (const [spanStart, spanEnd] of sentenceSpans(text)) {
    let start = spanStart;
    while (start < spanEnd) {
      const end =
        spanEnd - start > max ? cutPoint(text, start, spanEnd, max) : spanEnd;
      const kept = trimmed(text, start, end);
      if (kept) {
        const say = sayable(text.slice(kept[0], kept[1]));
        if (say) chunks.push({ start: kept[0], end: kept[1], say });
      }
      start = end;
    }
  }
  return chunks;
}

/** The index of the piece holding a char, or the next one after it */
export function chunkAt(chunks: SpeechChunk[], charIndex: number): number {
  const index = chunks.findIndex((chunk) => chunk.end > charIndex);
  return index === -1 ? chunks.length : index;
}
