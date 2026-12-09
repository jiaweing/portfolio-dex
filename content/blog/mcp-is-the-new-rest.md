---
title: "MCP is the new REST"
date: "2026-04-04"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

REST didn't win because it was the best protocol. It won because it was simple enough that everyone adopted it. Developers could understand it in an afternoon, and within a few years it was the default way software talked to other software.
Model Context Protocol has the same energy. Introduced by Anthropic in late 2024, MCP is quietly becoming the standard for how AI agents connect to the world. If you're building anything that touches AI in 2026, it's worth understanding why.
## What MCP is
MCP is a standardized way for AI agents to discover and call tools. Think of OpenAPI or Swagger, but designed for agents instead of human developers.
With a traditional REST API, a developer reads the docs, understands the endpoints, writes integration code and handles errors. The developer does the reasoning. With MCP, the AI model discovers what tools are available, understands what they do and decides how to use them, all at runtime.
The protocol defines three primitives: tools (actions the agent can take), resources (data the agent can read) and prompts (reusable templates for common interactions). An MCP server exposes these, and any MCP client, whether Claude, ChatGPT, Cursor or VS Code, can connect and start using them.
MCP doesn't replace REST APIs. Most MCP servers call REST APIs under the hood. MCP adds a layer on top that makes existing APIs legible to AI. It translates between human-designed services and machine reasoning.
## Why now
The agent explosion created an integration crisis.
Every AI application needs to connect to external tools, databases, APIs and services. Without a standard, each pairing of model and tool needs a custom integration. With M models and N tools, you build M×N integrations. REST solved the same fragmentation for web services two decades ago.
MCP collapses that to M+N. Build one MCP server for your tool, and every MCP-compatible agent can use it. Build one MCP client into your agent, and it can talk to every MCP server.
```mermaid
flowchart LR
  A1["Claude"] --> P(("MCP"))
  A2["ChatGPT"] --> P
  A3["Cursor"] --> P
  P --> S1["GitHub server"]
  P --> S2["Slack server"]
  P --> S3["Database server"]
```
The adoption numbers are striking. By the end of 2025, the MCP ecosystem had reached 97 million monthly SDK downloads across Python and TypeScript, with over 10,000 active servers. Claude, ChatGPT, Cursor, Gemini, Microsoft Copilot and Visual Studio Code all have first-class client support.
In January 2026, Anthropic launched MCP Apps, which let tools return interactive UI components instead of plain text. Launch partners included Amplitude, Box, Canva, Figma, Hex, Monday and Slack. Each company chose which parts of its product to expose, which means asking what its value is when an AI agent is the interface.
That question will define the next era of SaaS.
## The Anthropic play
Anthropic didn't build MCP and keep it proprietary. They open-sourced it from day one, then in December 2025 donated it to the newly formed Agentic AI Foundation under the Linux Foundation. OpenAI and Block joined as co-founders. Google, Microsoft, AWS, Cloudflare and Bloomberg signed on as supporting members.
That was strategy, not charity.
Protocol control is ecosystem control. Whoever defines how agents connect to tools shapes the whole agentic economy. By open-sourcing MCP and getting competitors to co-sign it, Anthropic made sure its protocol became the shared infrastructure.
We've seen this playbook. Google shaped the web by building Chrome and V8, then open-sourcing them. The browser became the platform, and Google controlled the most important browser. Facebook shaped social with the Graph API, giving developers a standard way to build on social data while Facebook controlled the graph.
Anthropic is making the same bet. The protocol is open and the ecosystem is shared. But the company that wrote the spec and the reference implementations, and understands best how agents should use tools, has a structural advantage that's hard to copy.
## If you're building, you need an MCP server
If you build a developer tool or SaaS product in 2026 and you don't have an MCP server, you're invisible to agents.
When a developer asks Claude to "check the latest deployment status" or "find the failing test in CI," the agent looks for available MCP tools. If your platform doesn't expose an MCP server, the agent can't use it, and your product drops out of the workflow.
The early movers got this. Figma started with a local MCP server and later moved to a remote one. Amplitude exposed its insights layer. Slack opened its messaging and channel data. Being agent-accessible is a distribution channel now.
Wrapping an existing REST API in an MCP server is straightforward. The SDKs are mature, the spec is well documented, and there are plenty of examples. The harder part is deciding which capabilities to expose and how to structure them so agents can use them well.
## What's still broken
MCP isn't finished.
Authentication is still evolving. The protocol uses OAuth, but patterns for handling credentials across server types (local vs. remote, single-user vs. multi-tenant) aren't fully standardized. The 2026 roadmap lists auth as a priority area, so it's still a pain point.
Discovery is fragmented. There's no universal registry where agents can find MCP servers. The roadmap introduces "MCP Server Cards," a standard for exposing structured metadata at a `.well-known` URL so browsers, crawlers and registries can see a server's capabilities without connecting to it. That's still in development.
Scalability is a work in progress. Running MCP servers at scale has exposed gaps around horizontal scaling, stateless operation and middleware patterns. The next-generation transport aims to fix these so MCP can run statelessly across multiple server instances behind load balancers.
Then there's the wider protocol landscape. MCP handles tool access, while Google's Agent-to-Agent (A2A) protocol targets agent coordination, and protocols like ACP and UCP address commerce workflows. A full enterprise agent stack in 2026 will likely use several protocols, and the boundaries are still being drawn.
## The protocol layer is boring, and that's fine
Nobody showcases a protocol at a product launch. They showcase what it enables.
But the protocol layer is where empires are built. HTTP defined how the web worked. REST defined how APIs worked. TCP/IP defined how networks worked. Each was deeply boring on its own, and each created trillion-dollar ecosystems.
MCP is bidding to define how AI agents interact with the world. It's early and rough, and there's real work left. But the adoption curve is steep, the backing is broad, and the problem it solves, a universal way for agents to connect to tools, is only getting more urgent.
REST gave developers a shared language for building on the web. MCP is giving agents a shared language for building on everything else.
## References
1. [Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol), Anthropic
2. [Donating the Model Context Protocol and establishing the Agentic AI Foundation](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation), Anthropic
3. [A Year of MCP: From Internal Experiment to Industry Standard](https://www.pento.ai/blog/a-year-of-mcp-2025-review), Pento
4. [MCP's biggest growing pains for production use will soon be solved](https://thenewstack.io/model-context-protocol-roadmap-2026/), The New Stack
5. [The Model Context Protocol's impact on 2025](https://www.thoughtworks.com/en-us/insights/blog/generative-ai/model-context-protocol-mcp-impact-2025), Thoughtworks
6. [Everything your team needs to know about MCP in 2026](https://workos.com/blog/everything-your-team-needs-to-know-about-mcp-in-2026), WorkOS
7. [MCP Adoption Statistics 2025](https://mcpmanager.ai/blog/mcp-adoption-statistics/), MCP Manager
8. [MCP specification](https://modelcontextprotocol.io/specification/2025-11-25), Model Context Protocol
9. [MCP vs APIs: When to Use Which for AI Agent Development](https://www.tinybird.co/blog/mcp-vs-apis-when-to-use-which-for-ai-agent-development), Tinybird
10. [How MCP apps are turning SaaS into context engines](https://www.linkedin.com/pulse/how-mcp-apps-turning-saas-context-engines-ravi-madabhushi-7eh5c), Ravi Madabhushi
