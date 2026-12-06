import { z } from "zod";
import { AD_LIMITS, cleanAdUrl, cleanLine } from "@/lib/sponsor-config";
import { SPONSOR_TIERS } from "@/lib/sponsor-tiers";

/* The rules an ad is checked against, in the form and again on the server.
   Only the form and the API load this file; what an ad is and how it is
   shown live in lib/sponsor-config.ts. */

// Ads the site does not carry. A match is refused before checkout. Whole
// words only, so "Grape" and "Scunthorpe" pass.
const REFUSED =
  /\b(porn\w*|xxx|nsfw|escorts?|casinos?|betting|gambl\w*|viagra|onlyfans|nudes?|fuck\w*|shit\w*|cunts?|nigg\w*|fag+s?|nazis?|rape)\b/i;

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

/** A new ad: the ad and the tier it is for */
export const newAdInput = adInput.extend({ tier: z.enum(SPONSOR_TIERS) });

/** The message for the first thing wrong with an ad */
export function adError(error: z.ZodError) {
  const issue = error.issues[0];
  if (issue?.message === "refused") {
    return "This site doesn't carry that kind of ad";
  }
  if (issue?.path[0] === "url") {
    return "Use a full https link, like https://yoursite.com";
  }
  if (issue?.path[0] === "tier") {
    return "Pick a tier";
  }
  if (issue?.path[0] === "name") {
    return `Name needs 2 to ${AD_LIMITS.name} characters`;
  }
  return `Keep the tagline under ${AD_LIMITS.tagline} characters`;
}
