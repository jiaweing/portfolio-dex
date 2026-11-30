"use client";

import { useEffect } from "react";
import profileData from "@/data/profile.json";

// A tool that lists up to `limit` (default 20) items from an /api/mcp route
function listTool(name: string, description: string, endpoint: string) {
  return {
    name,
    description,
    inputSchema: {
      type: "object",
      properties: {
        limit: { type: "number", description: "Max results" },
      },
    },
    execute: async ({ limit = 20 }: { limit?: number }) => {
      const res = await fetch(endpoint);
      const data = await res.json();
      return data.slice(0, limit);
    },
  };
}

export function WebMCPProvider() {
  useEffect(() => {
    if (!("modelContext" in navigator)) return;

    const mc = (navigator as any).modelContext;

    mc.registerTool({
      name: "get_profile",
      description:
        "Get Jia Wei Ng's profile info, current roles, and social links",
      inputSchema: { type: "object", properties: {} },
      execute: async () => {
        const present = (profileData as any).present;
        const social = (profileData as any).social;
        return {
          name: "Jia Wei Ng",
          bio: "a founder, designer & engineer",
          currentRoles: present,
          social,
        };
      },
    });

    mc.registerTool(
      listTool(
        "list_projects",
        "List projects from Jia Wei Ng's portfolio",
        "/api/mcp/projects"
      )
    );

    mc.registerTool(
      listTool(
        "list_blog_posts",
        "List recent blog posts from Jia Wei Ng's blog",
        "/api/mcp/blog"
      )
    );
  }, []);

  return null;
}
