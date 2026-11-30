import { getStackItems } from "@/lib/content";
import { cachedContentJson } from "../cached-json";

export const revalidate = 1800;

export async function GET() {
  return cachedContentJson({ items: await getStackItems() });
}
