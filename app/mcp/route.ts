import profileData from "@/data/profile.json";
import {
  MCP_SERVER,
  PROFILE_TOOL_DESCRIPTION,
  postSummaries,
  projectSummaries,
} from "@/lib/mcp";

export const dynamic = "force-dynamic";

// A list tool's input: an optional cap on how many `noun` to return
const limitSchema = (noun: string) => ({
  type: "object",
  properties: {
    limit: {
      type: "number",
      description: `Max number of ${noun} to return (default 20)`,
    },
  },
});

const TOOLS = [
  {
    name: "get_profile",
    description: PROFILE_TOOL_DESCRIPTION,
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "list_projects",
    description: "List projects from Jia Wei Ng's portfolio",
    inputSchema: limitSchema("projects"),
  },
  {
    name: "list_blog_posts",
    description: "List published blog posts from Jia Wei Ng's blog",
    inputSchema: limitSchema("posts"),
  },
];

async function executeTool(name: string, args: Record<string, unknown>) {
  if (name === "get_profile") {
    const present = (profileData as any).present;
    const social = (profileData as any).social;
    return {
      name: "Jia Wei Ng",
      bio: "a founder, designer & engineer based in Singapore",
      url: "https://jiaweing.com",
      currentRoles: present.map((r: any) => ({
        title: r.title,
        organization: r.organization,
        url: r.url,
        description: r.description,
      })),
      social: social.map((s: any) => ({ name: s.name, url: s.url })),
    };
  }

  const limit = (args.limit as number) ?? 20;
  if (name === "list_projects") {
    return (await projectSummaries()).slice(0, limit);
  }
  if (name === "list_blog_posts") {
    return (await postSummaries()).slice(0, limit);
  }

  throw new Error(`Unknown tool: ${name}`);
}

const rpcResult = (id: unknown, result: unknown) => ({
  jsonrpc: "2.0",
  id,
  result,
});

const rpcError = (id: unknown, code: number, message: string) => ({
  jsonrpc: "2.0",
  id,
  error: { code, message },
});

async function handleJsonRpc(body: any) {
  const { jsonrpc, id, method, params } = body;

  if (jsonrpc !== "2.0") {
    return rpcError(null, -32_600, "Invalid Request");
  }

  if (method === "initialize") {
    return rpcResult(id, {
      protocolVersion: "2024-11-05",
      serverInfo: MCP_SERVER,
      capabilities: { tools: {} },
    });
  }

  if (method === "tools/list") {
    return rpcResult(id, { tools: TOOLS });
  }

  if (method === "tools/call") {
    const toolName = params?.name as string;
    const toolArgs = (params?.arguments as Record<string, unknown>) || {};
    try {
      const result = await executeTool(toolName, toolArgs);
      return rpcResult(id, {
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
      });
    } catch (err: any) {
      return rpcError(id, -32_603, err.message || "Internal error");
    }
  }

  return rpcError(id, -32_601, "Method not found");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await handleJsonRpc(body);
    return Response.json(response);
  } catch {
    return Response.json(rpcError(null, -32_700, "Parse error"), {
      status: 400,
    });
  }
}

export async function GET() {
  return Response.json(
    {
      name: `${MCP_SERVER.name} MCP server`,
      version: MCP_SERVER.version,
      protocol: "JSON-RPC 2.0",
      endpoint: "POST /mcp",
      tools: TOOLS.map((t) => t.name),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
