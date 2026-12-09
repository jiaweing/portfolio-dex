---
title: "MCP is just plumbing"
date: "2026-03-21"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Model Context Protocol is having its moment. Conference talks, Twitter threads, startups pivoting to "MCP-native," venture capital firms publishing deep dives. If you've been near AI in the past year, you've heard the pitch: MCP is the USB-C for AI, the universal standard that will connect every model to every tool.
MCP is a protocol, not a product. It's plumbing. The companies that win won't be the ones who adopt MCP first. They'll be the ones who build useful things on top of it.
## What MCP is
Strip away the marketing and MCP is simple. Released by Anthropic in November 2024, the Model Context Protocol is an open standard for how AI models connect to external tools, data sources and APIs. It uses a client-server architecture with JSON-RPC 2.0 messages, inspired heavily by the Language Server Protocol (LSP) that powers autocomplete in code editors.
Before MCP, every integration between an AI model and an external system needed a custom connector. If you wanted Claude to talk to your database, you wrote one integration. If you wanted it to also read your CRM, that was another. Each new tool meant new glue code, new auth handling, new failure modes. MCP replaces that with a single protocol. Build one MCP server for your tool, and any MCP client can use it.
That's useful. But useful plumbing and competitive advantage are different things.
## The REST analogy
We've seen this movie. In the mid-2000s, REST became the dominant pattern for web APIs. It replaced a patchwork of SOAP, XML-RPC and proprietary protocols with a clean, standardized approach. REST won decisively, and for good reason.
But nobody ever won a customer by saying "we use REST." REST was table stakes. The value was in what you built on top of it: the products, the experiences, the data. The protocol layer became invisible, as it should.
MCP is on the same path. Right now it feels novel because we're in the adoption phase. OpenAI integrated it across their products in March 2025. Google DeepMind followed. Notion, Slack and GitHub are building MCP servers. The industry is coalescing around a standard, which is what needs to happen.
Once everyone has MCP support, having it means nothing. It becomes the baseline, not the moat.
## Why protocol hype cycles happen
Developers love standardization stories. There's something satisfying about the idea that one protocol will clean up a mess and make everything work together. And AI tooling in 2024 was a mess, full of fragmented integrations, vendor-specific APIs and duplicated effort.
MCP arrived at the right moment with the right pitch. Anthropic framed it as "USB-C for AI," a catchy metaphor that's a bit misleading. USB-C is a physical connector. MCP is closer to HTTP, a set of rules for how software talks to other software.
The hype cycle ran the usual course. First came breathless adoption, then the backlash. By early 2026 the discourse had already shifted. Charles Chen, an engineering lead at Motion, described how his team "entirely skipped the MCP hype cycle" because most of their use cases were better served by simple API wrappers. The influencers who'd championed MCP moved on to championing CLIs.
Neither extreme is right. MCP isn't revolutionary and it isn't useless. It's infrastructure.
## The value: interoperability and less lock-in
MCP's best feature is that it cuts the integration tax. Before MCP, if you built an AI agent that needed ten tools, you wrote ten integrations. If you switched AI providers, you might rewrite them all.
Now a well-built MCP server for a project management tool works with Claude, ChatGPT, Cursor or any other MCP client. Tool makers build one server, agent builders connect to many. It's not flashy, but it removes tedious, repetitive work.
For enterprises, the benefits go further. Centralized MCP servers over HTTP (as opposed to local servers over stdio) give you telemetry, observability and security controls that are hard to get with distributed CLI tools. You get standardized auth via OAuth, centralized secret management, and a way to track which tools are used across an organization. As teams move from experimental "vibe coding" to production-grade agentic engineering, that infrastructure becomes necessary.
## Who benefits
MCP creates value unevenly. Tool makers like Notion, Slack, GitHub and Salesforce benefit a lot. By publishing an MCP server, they make their product available to every AI agent without negotiating individual integrations. It's the same logic that drove companies to build REST APIs a decade ago: reduce friction, widen the surface, let others build on your platform.
Agent builders benefit differently. They get a growing catalog of tools to plug in without custom code. But the hard problems in building useful agents (planning, reasoning, error recovery, knowing when to ask for help) have nothing to do with the protocol. Connecting is the easy part.
The open question is whether a new layer of "MCP middleware" companies will emerge: gateway services, server hosting platforms, tool registries. Andreessen Horowitz published a market map showing early movement, with companies building MCP marketplaces, server generation tools and hosting. Some will become real businesses. They'll succeed because of what they build on top of the protocol, not because of the protocol.
## The "MCP-native" startup trap
This is where I get worried. I've seen startups pitch themselves as "MCP-native" as if the protocol were a differentiator. That's like pitching a company as "REST-native" in 2010. It's an implementation detail, not a value proposition.
A company built on a protocol layer sits on someone else's foundation. Protocols change. Anthropic controls MCP's direction, and while it's open source, the governance model is still evolving. Protocols also commoditize by design. If MCP succeeds, integrations become cheap and easy for everyone, so integration quality alone won't differentiate anyone.
The startups that win will solve hard problems and happen to use MCP as plumbing. They'll build better agent reasoning, better domain-specific tools, better user experiences. Speaking the protocol is not a selling point.
## Where MCP fits in an agent architecture
In my own work building agent pipelines, MCP sits in a specific, useful and unsexy layer. It's the connection fabric between an agent and its tools. It handles "how do I call this thing" so I can focus on "what should I call and why."
The interesting architecture decisions are all above the protocol. How does the agent decide which tools to use? How does it recover when a tool call fails? How does it manage context across a multi-step workflow? How does it know when it's done? Those decide whether an agent is useful or just impressive in a demo.
MCP makes the plumbing reliable and consistent. Good. It's still plumbing.
## The 18-month prediction
My bet: within 18 months, nobody will talk about MCP anymore. It won't have failed. It will have succeeded and become invisible, like HTTPS. You don't think about HTTPS when you browse. You don't think about TCP/IP when you stream a video. You don't think about REST when you use an app that calls an API.
MCP will go the same way. Every major AI tool will support it. Every major SaaS product will publish an MCP server. The protocol will fade into the background while the real innovation happens in the layers above.
That's the best thing you can say about a piece of infrastructure. The best plumbing is the kind you never think about.
## References
1. Anthropic, "Introducing the Model Context Protocol," November 2024, [https://www.anthropic.com/news/model-context-protocol](https://www.anthropic.com/news/model-context-protocol)
2. Model Context Protocol, "What is the Model Context Protocol (MCP)?," [https://modelcontextprotocol.io/docs/getting-started/intro](https://modelcontextprotocol.io/docs/getting-started/intro)
3. Wikipedia, "Model Context Protocol," [https://en.wikipedia.org/wiki/Model_Context_Protocol](https://en.wikipedia.org/wiki/Model_Context_Protocol)
4. Yoko Li, "A Deep Dive Into MCP and the Future of AI Tooling," Andreessen Horowitz, March 2025, [https://a16z.com/a-deep-dive-into-mcp-and-the-future-of-ai-tooling/](https://a16z.com/a-deep-dive-into-mcp-and-the-future-of-ai-tooling/)
5. Charles Chen, "MCP is Dead; Long Live MCP!," March 2026, [https://chrlschn.dev/blog/2026/03/mcp-is-dead-long-live-mcp/](https://chrlschn.dev/blog/2026/03/mcp-is-dead-long-live-mcp/)
6. Karrtik Iyer, "The Model Context Protocol: Getting beneath the hype," Thoughtworks, May 2025, [https://www.thoughtworks.com/en-us/insights/blog/generative-ai/model-context-protocol-beneath-hype](https://www.thoughtworks.com/en-us/insights/blog/generative-ai/model-context-protocol-beneath-hype)
7. Speakeasy, "Common Criticisms of MCP (And Why They Miss the Point)," [https://www.speakeasy.com/mcp/mcp-for-skeptics/common-criticisms](https://www.speakeasy.com/mcp/mcp-for-skeptics/common-criticisms)
