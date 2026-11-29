import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  findCard,
  SHARE_CARDS,
} from "@/components/wrapped-2026/share/share-config";
import { ShareLanding } from "@/components/wrapped-2026/share/share-landing";
import { wrappedMetadata } from "@/components/wrapped-2026/share/share-metadata";
import { Wrapped2026View } from "../wrapped-2026-view";

/* One page per chapter, so a shared chapter unfurls with its own card. It is
   the whole Wrapped, opened at that chapter. */

export const revalidate = 86_400;
export const dynamicParams = false;

export function generateStaticParams() {
  return SHARE_CARDS.map((card) => ({ section: card.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const card = findCard(section);
  return card ? wrappedMetadata(card) : {};
}

export default async function Wrapped2026SectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const card = findCard(section);
  if (!(card && card.anchor)) {
    notFound();
  }
  return (
    <>
      <Wrapped2026View />
      <ShareLanding anchor={card.anchor} />
    </>
  );
}
