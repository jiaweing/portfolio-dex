import { wrappedMetadata } from "@/components/wrapped-2026/share/share-metadata";
import { Wrapped2026View } from "./wrapped-2026-view";

/* 2026 Wrapped. Each chapter also has its own share page, /2026/<chapter>,
   which renders this same Wrapped with that chapter's link preview. */

export const metadata = wrappedMetadata();

// Hourly, so the live Plausible visitor numbers show soon after a deploy.
export const revalidate = 3600;

export default function Wrapped2026Page() {
  return <Wrapped2026View />;
}
