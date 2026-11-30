import { projectSummaries } from "@/lib/mcp";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await projectSummaries());
}
