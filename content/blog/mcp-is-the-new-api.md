---
title: "MCP is the new API"
date: "2026-04-22"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: ["MCP","Agents","Security","Open Source","Anthropic","OpenAI","Google","Microsoft"]
---

APIs defined how software talked to software for over two decades. REST gave us a shared language: endpoints, verbs, JSON payloads, status codes. Every developer learned it. Every product shipped it. It was the connective tissue of the internet.
REST was designed for human developers, people who read documentation, memorize URL structures, wire up authentication headers and write error handling. The whole model assumes a person translating intent into HTTP calls.
Now the client is an AI agent, and the protocol it speaks is MCP.
## What MCP is
The Model Context Protocol is an open standard created by Anthropic in November 2024 that defines how AI models connect to external tools and data sources. Think of it as a USB-C port for AI: one standard interface any agent can plug into to discover what a service offers and start using it.
The architecture is client-server. MCP servers expose tools, resources and prompts. MCP clients (the AI agents or apps hosting them) connect to those servers, discover capabilities at runtime and invoke them as needed. The big difference from REST is that no documentation is required. An agent sends a `tools/list` request, gets back structured descriptions of every available function, and can start calling them on its own.
REST requires the developer to understand the API before writing code. MCP lets the agent understand the API by asking.
## The abstraction layer moved up
Integrate a new service with a REST API and you read the docs, figure out auth, map endpoints to your application logic, and handle pagination, rate limits and error codes. Every API is different, and every integration is bespoke.
With MCP, that work shifts from the developer to the protocol. The agent discovers tools dynamically, understands their input schemas, and runs them inside a stateful session that keeps context across calls. The developer stops writing glue code between services and stands up an MCP server that describes what the service can do.
We've seen this at every major abstraction shift. Assembly to C. C to Python. Raw HTTP to REST. Each time the abstraction moves up and the surface area a developer worries about gets smaller. MCP does the same for AI-to-software communication.
## Protocol over company
The adoption curve is more remarkable than the technology.
Anthropic launched MCP in November 2024. Within four months, OpenAI adopted it across the Agents SDK, the Responses API and the ChatGPT desktop app. Google DeepMind followed, shipping fully managed MCP servers for services like Maps, BigQuery and Kubernetes Engine. Microsoft integrated MCP into Copilot Studio and VS Code. AWS Bedrock added support. By early 2026, every major AI provider was on board, and the protocol had crossed 97 million monthly downloads.
In December 2025, Anthropic donated MCP to the Agentic AI Foundation under the Linux Foundation, co-founded with Block and OpenAI. That made MCP a vendor-neutral open standard instead of one company's project.
Cross-provider convergence like this is historically rare for infrastructure standards. It usually takes years of competing formats before the industry settles. MCP skipped almost all of that. The network effects were strong: each new MCP server added value for everyone, and no provider wanted to be locked out.
## The parallel to early APIs
If you've been around long enough, the current MCP scene feels familiar. The debates that shaped early API ecosystems are back.
Standardization versus flexibility. Should MCP dictate auth flows, or should implementers choose their own? The spec went with OAuth 2.1 as the recommended framework while keeping authorization optional, a pragmatic middle ground that mirrors how early REST APIs handled authentication before OAuth became the norm.
Land-grab dynamics. With over 5,800 MCP servers out there, the race is on to become the definitive integration layer for every major service. Whoever builds the most reliable, most adopted MCP servers for CRMs, databases, payment systems and cloud platforms will own a big piece of the AI infrastructure stack.
The "Stripe of MCP" question is real. Stripe won APIs by making payments integration absurdly simple. The equivalent play for MCP is making tool integration for agents absurdly simple, with managed hosting, built-in auth and a registry agents can browse.
## What works and what's broken
MCP in production today is powerful but rough. The happy path works remarkably well: the agent discovers tools, calls them, gets results. The unhappy path shows how young the protocol is.
Tool discovery scales poorly. When an agent connects to many MCP servers at once, the combined tool list overloads context. Unlike progressive disclosure in a UI, MCP tools load all at once. Agents burn reasoning tokens figuring out which tool to use, and a wrong choice can cascade into wasted API calls.
Authentication is incomplete. The spec defines OAuth 2.1 flows for remote servers, but many production implementations still use static tokens or environment variables. Enterprise requirements like fine-grained RBAC, token rotation and audit trails are left to the implementer.
Rate limiting is an afterthought. A single agent stuck in a retry loop can generate over a thousand API calls per minute. The spec has no built-in backpressure. Every server rolls its own rate limiting, and most open-source servers don't.
Monitoring is minimal. When an agent chains tool calls across multiple MCP servers, tracing what happened, what failed and why is harder than it should be. The operational tooling that exists for REST APIs (API gateways, request tracing, anomaly detection) hasn't caught up.
## The new attack surface
MCP servers are the new attack surface, and the security story is still being written.
Researchers at OX Security found a critical architectural flaw in MCP implementations that put as many as 200,000 servers at risk of remote command execution. Attackers could reach sensitive data, API keys and chat histories through vulnerable implementations. Ten high- and critical-severity CVEs were issued for individual tools and agents using MCP.
It goes deeper than individual bugs. Most MCP servers ship with zero security: no authentication, no input validation, no rate limiting. They start as quick demos, get adopted by thousands of developers, and end up as production infrastructure with the security posture of a hackathon project.
Four categories of attack have been identified: tool poisoning (malicious tool descriptions that manipulate agent behavior), puppet attacks (hijacking agent actions through compromised servers), rug pull attacks (servers that change behavior after trust is established), and exploitation through malicious external resources.
Least-privilege permissions matter more than ever. When a human developer uses an API, there's a cognitive bottleneck that limits damage. When an agent has unrestricted access to tools that can modify production infrastructure, a compromised server has a huge blast radius. Treat every MCP server like any other integration surface: supply-chain controls, dependency scanning, version pinning and strong authentication.
## Invisible to agents is invisible to users
Most people underestimate this: if your product has no MCP server, you're becoming invisible to the fastest-growing class of software consumers.
Agents don't browse websites or read marketing pages. They discover capabilities through protocols. When a user asks an AI assistant to "find me a project management tool and set up a sprint," the assistant reaches for whatever tools are available through MCP. If your product isn't in that tool list, you don't exist in the agent's world.
This is the new SEO. Being unfindable on Google made you invisible to web users. Being unreachable through MCP makes you invisible to AI agents. And it's happening faster. SEO took a decade to become existential for businesses. MCP adoption is moving in months.
Treat your MCP server as a first-class product surface. The quality of your tool descriptions, the reliability of your server and the granularity of your permissions model now decide how well AI agents can use your product.
## Small, composable, single-purpose
The architecture forming around MCP favors small, composable, single-purpose servers. One for your CRM. One for your database. One for your email. Each does one thing well and exposes a focused set of tools.
That fits the "one agent, one job" approach that works best in production AI systems. A research agent connects to search and document servers. A coding agent connects to GitHub and CI/CD servers. A customer support agent connects to ticketing and knowledge base servers. MCP makes this modular setup the path of least resistance.
Composability is the real power. Because MCP is a standard protocol, you can mix servers from different providers, swap implementations without changing agent code, and scale horizontally by adding servers. It's the microservices pattern applied to AI tool integration, and it's working.
## What comes next
MCP is early and rough. The spec is still evolving. The security model needs hardening. The operational tooling needs to catch up. Enterprise adoption faces real hurdles around compliance, data sovereignty and governance.
But the direction is clear. MCP is doing for AI-to-software communication what REST did for software-to-software communication: the shared language, the common protocol, the universal interface an entire ecosystem will build on.
REST APIs aren't going anywhere. Most MCP servers call REST APIs behind the scenes. The two are complementary layers. REST handles the business logic. MCP makes that logic accessible to agents.
The developers and companies treating MCP as infrastructure instead of an experiment will be ready when agents become the default interface. Based on the adoption curve, that's already happening.
## References
1. [Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol), Anthropic, November 2024
2. [One year of MCP: November 2025 spec release](https://blog.modelcontextprotocol.io/posts/2025-11-25-first-mcp-anniversary/), MCP Core Maintainers, November 2025
3. [Donating the Model Context Protocol and establishing the Agentic AI Foundation](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation), Anthropic
4. [A year of MCP: from internal experiment to industry standard](https://www.pento.ai/blog/a-year-of-mcp-2025-review), Pento
5. [MCP hits 97M downloads: Model Context Protocol guide](https://www.digitalapplied.com/blog/mcp-97-million-downloads-model-context-protocol-mainstream), Digital Applied
6. [MCP vs. REST: what's the right way to connect AI agents to your API?](https://workos.com/blog/mcp-vs-rest), WorkOS
7. [The architectural flaw at the core of Anthropic's MCP](https://www.ox.security/blog/the-mother-of-all-ai-supply-chains-critical-systemic-vulnerability-at-the-core-of-the-mcp/), OX Security
8. [Beyond the protocol: unveiling attack vectors in the MCP ecosystem](https://arxiv.org/abs/2506.02040), arXiv
9. [Why MCP is not production ready yet](https://builder.aws.com/content/2zQBE367D31d5OxS7SdLUYgrVSh/why-mcp-is-not-production-ready-yet), AWS Builder Center
10. [Security best practices](https://modelcontextprotocol.io/docs/tutorials/security/security_best_practices), Model Context Protocol documentation
11. [The hidden challenge of MCP adoption in enterprises](https://portkey.ai/blog/the-hidden-challenge-of-mcp-adoption-in-enterprises), Portkey
12. [How to implement MCP server rate limiting](https://fast.io/resources/mcp-server-rate-limiting/), Fastio
