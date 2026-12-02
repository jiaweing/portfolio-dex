import { z } from "zod";

/* The sponsor offer and the shape of an ad. Safe for the browser: no keys
   live here. The price is charged by Polar, so a change to the product's
   price there needs the same change here. */

export const SPONSOR_OFFER = {
  /** US dollars a month, as charged by the Polar product */
  priceUsd: 29,
  /** How many sponsors the site carries at once */
  slots: 6,
  /** Where a sponsor changes their card, gets invoices or cancels */
  portalUrl: "https://polar.sh/amajor/portal",
  contactEmail: "hey@jiaweing.com",
} as const;

export const AD_LIMITS = { name: 40, tagline: 90, url: 200 } as const;

// Invisible and direction-flipping characters that can disguise a text
const HIDDEN_CHARS = /[\p{Cc}\p{Cf}]/gu;
const SPACES = /\s+/g;
const WWW = /^www\./;

/** One line of plain text: single spaces, nothing invisible */
export const cleanLine = (text: string) =>
  text.replace(SPACES, " ").replace(HIDDEN_CHARS, "").trim();

// Ads the site does not carry. A match is refused before checkout. Whole
// words only, so "Grape" and "Scunthorpe" pass.
const REFUSED =
  /\b(porn\w*|xxx|nsfw|escorts?|casinos?|betting|gambl\w*|viagra|onlyfans|nudes?|fuck\w*|shit\w*|cunts?|nigg\w*|fag+s?|nazis?|rape)\b/i;

const HOST = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

/** A link as a plain https address on a real host name, or null */
export function cleanAdUrl(raw: string): string | null {
  const text = raw.trim();
  const withScheme = text.includes("://") ? text : `https://${text}`;
  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    return null;
  }
  const plain =
    url.protocol === "https:" &&
    !url.username &&
    !url.password &&
    !url.port &&
    HOST.test(url.hostname);
  if (!plain) {
    return null;
  }
  url.hash = "";
  const href = url.toString();
  return href.length <= AD_LIMITS.url ? href : null;
}

/** "ryuhq.com" from "https://www.ryuhq.com/pricing" */
export function adHost(url: string) {
  try {
    return new URL(url).hostname.replace(WWW, "");
  } catch {
    return "";
  }
}

const line = (max: number) =>
  z
    .string()
    .transform(cleanLine)
    .pipe(z.string().max(max))
    .refine((text) => !REFUSED.test(text), "refused");

/** What a sponsor writes: who they are, one line about them, where to go */
export const adInput = z.object({
  name: line(AD_LIMITS.name).pipe(z.string().min(2)),
  tagline: line(AD_LIMITS.tagline).optional().default(""),
  url: z
    .string()
    .max(AD_LIMITS.url + 8)
    .transform((raw, ctx) => {
      const url = cleanAdUrl(raw);
      if (!url || REFUSED.test(url)) {
        ctx.addIssue({ code: "custom", message: "url" });
        return z.NEVER;
      }
      return url;
    }),
});

export type AdInput = z.infer<typeof adInput>;

/** An ad as the site shows it */
export interface Sponsor extends AdInput {
  id: string;
}

export type SponsorStatus = "pending" | "active" | "ended";

/** What its owner sees of a sponsorship */
export interface SponsorState {
  sponsor: Sponsor;
  status: SponsorStatus;
  /** Set once a cancelled sponsorship has an end date */
  endsAt: string | null;
}

/** What GET /api/sponsors answers */
export interface SponsorList {
  sponsors: Sponsor[];
  slots: { total: number; open: number };
  /** False while the server cannot take a payment, so nothing is offered */
  accepting: boolean;
}

/** The message for the first thing wrong with an ad */
export function adError(error: z.ZodError) {
  const issue = error.issues[0];
  if (issue?.message === "refused") {
    return "This site doesn't carry that kind of ad";
  }
  if (issue?.path[0] === "url") {
    return "Use a full https link, like https://yoursite.com";
  }
  if (issue?.path[0] === "name") {
    return `Name needs 2 to ${AD_LIMITS.name} characters`;
  }
  return `Keep the tagline under ${AD_LIMITS.tagline} characters`;
}
