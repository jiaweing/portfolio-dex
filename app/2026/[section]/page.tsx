import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import {
  findCard,
  SHARE_CARDS,
} from "@/components/wrapped-2026/share/share-config";
import { ShareLanding } from "@/components/wrapped-2026/share/share-landing";
import { wrappedMetadata } from "@/components/wrapped-2026/share/share-metadata";
import { Wrapped2026View } from "../wrapped-2026-view";

/* One page per chapter, so a shared chapter unfurls with its own card. It is
   the whole Wrapped, opened at that chapter. */

// Hourly, so the live Plausible visitor numbers show soon after a deploy.
export const revalidate = 3600;
export const dynamicParams = false;

/* Places in the Wrapped that have no page of their own. A guessed address
   goes to the place itself instead of the not-found page. */
const MOVED: Record<string, string> = {
  wrapped: "/2026",
  room: "/2026#room",
  builds: "/2026#builds",
  bonus: "/2026#bonus",
  next: "/2026#next",
};

interface SectionProps {
  params: Promise<{ section: string }>;
}

export function generateStaticParams() {
  const sections = new Set([
    ...SHARE_CARDS.map((card) => card.slug),
    ...Object.keys(MOVED),
  ]);
  return [...sections].map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: SectionProps): Promise<Metadata> {
  const { section } = await params;
  const card = findCard(section);
  return card ? wrappedMetadata(card) : {};
}

export default async function Wrapped2026SectionPage({ params }: SectionProps) {
  const { section } = await params;
  const moved = MOVED[section];
  if (moved) {
    permanentRedirect(moved);
  }
  const card = findCard(section);
  if (!card?.anchor) {
    notFound();
  }
  return (
    <>
      <Wrapped2026View />
      <ShareLanding anchor={card.anchor} />
    </>
  );
}
