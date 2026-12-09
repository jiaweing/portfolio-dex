---
title: "We’re building for agents"
date: "2026-03-15T15:51:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

Something changed quietly over the last year. Documentation sites started adding "Copy as Markdown" buttons. Then "Ask ChatGPT" and "Ask Claude" links appeared, deep-linking into chatbots with `?q=` parameters pre-filled with context from the docs. It looked like a small convenience feature. But we're not only building for humans anymore. We're building for agents too.
## Docs are no longer just for humans
For decades, documentation was for people. You wrote it so a developer could read it, understand it and implement it. The design showed that: syntax highlighting, collapsible sections, search bars, nice typography.
Now there's a second reader. AI agents read documentation at scale, and they don't care about your CSS. They want clean, structured text that fits in a context window. The "Copy as Markdown" button says it all. LINE Developers added "Copy for LLM" and "View as Markdown" buttons under page titles. Retool's docs let you copy any page as Markdown, built specifically for pasting into an LLM. Palantir, Mastercard and dozens of others did the same.
Then came the deep links. Docs sites started adding buttons that open ChatGPT, Gemini or Claude with a pre-filled question about the page you're on. One click and you're talking to an AI that already has the context. The docs became the bridge between the reader and the agent.
## The llms.txt standard
In September 2024, Jeremy Howard proposed a simple idea: a `/llms.txt` file at the root of your site, like `robots.txt`, but for large language models. It gives a structured map of your site's most important content in a format LLMs can parse cheaply.
Adoption took off. By late 2025, over 844,000 websites had an `llms.txt` according to BuiltWith tracking data. Anthropic, Cloudflare, Stripe, Vercel and Astro all adopted it. It usually comes in two flavours: a short `llms.txt` with links to key resources, and a fuller `llms-full.txt` that inlines the actual content.
The reasoning is practical. Context windows are too small for most whole websites, and turning complex HTML full of navigation, ads and JavaScript into clean text is hard and lossy. One curated Markdown file fixes both.
## Content negotiation and the two-audience problem
Mintlify went further with content negotiation, a standard HTTP mechanism where the server responds differently depending on what the client asks for. A browser requesting a docs page gets the full HTML with all the visual design. An AI agent requesting the same page with an `Accept: text/markdown` header gets clean Markdown.

```mermaid
flowchart LR
  B["Browser"] --> P["Same docs URL"]
  A["AI agent: Accept text/markdown"] --> P
  P --> H["Rich HTML for humans"]
  P --> M["Clean Markdown for agents"]
```

That cuts token usage by 30x for the same information. Nothing is hidden or duplicated. Each reader just gets what it needs.
Mintlify also came up with `install.md`, a format for installation instructions that humans can read and AI agents can execute. The same document is a guide for a developer and a list of runnable steps for an agent. Two onboarding paths from one source of truth.
## MCP changed the integration game
The Model Context Protocol, introduced by Anthropic, gets called "USB-C for AI integrations." Before MCP, every agent needed a custom integration for every tool it wanted to use. A GitHub integration. A Slack integration. A database integration. Each built from scratch, each a bit different.
MCP is one shared protocol. Developers implement it once in their agent and get access to a whole catalogue of integrations. MCP servers connect to third-party apps and expose their data and functions as standard tools that any MCP-compatible agent can call.
The setup is simple: an LLM handles requests and decides when to call a tool, an MCP client turns those requests into properly structured calls, and an MCP server handles the actual connection to the outside system. Google, Microsoft and dozens of other companies have built MCP servers for their platforms.
That makes it far easier for libraries and tools to become usable by agents. You don't wait for each AI platform to build you a custom integration. You publish an MCP server and every compatible agent can use your tool straight away.
## The ones who make it easy are winning
The competition is already visible. The libraries, frameworks and platforms that are easiest for agents to use are the ones growing fastest. Good documentation isn't enough anymore. It has to be agent-ready.
Think about how a developer works now. You're building something, you hit a problem, and instead of reading docs page by page, you paste the relevant docs into Claude or ChatGPT and ask. The library that makes this painless, with clean Markdown exports, `llms.txt` files and MCP servers, is the one you'll reach for next time.
That becomes a flywheel. Better agent support means more developers using your tool with AI help, which means more real usage, more community contributions and better docs, which makes agent support better again.
## For builders
If you're building a developer tool, a library or anything with documentation:
1. **Add `llms.txt` to your site.** Low effort, and your content is immediately easier for agents to use. Start with a curated list of your most important pages.
2. **Support content negotiation.** Serve Markdown when agents ask for it. Your docs platform may already do this.
3. **Publish an MCP server.** If your tool has an API, wrapping it in an MCP server makes it usable by every compatible agent right away.
4. **Write for two readers.** Every doc now has a human reader and an agent reader. Structure it so both can get what they need.
5. **Make installation agent-friendly.** Structured setup steps an agent can follow one by one will more and more be how developers onboard.
Documentation is now infrastructure that agents depend on, and teams that get this early will have an edge as AI-assisted development becomes the default.
## References
1. Jeremy Howard, "The /llms.txt file" proposal, [https://llmstxt.org/](https://llmstxt.org/)
2. BuiltWith, llms.txt adoption tracking, [https://trends.builtwith.com/robots/LLMS-Text](https://trends.builtwith.com/robots/LLMS-Text)
3. Mintlify, "Improved agent experience with llms.txt and content negotiation," [https://www.mintlify.com/blog/context-for-agents](https://www.mintlify.com/blog/context-for-agents)
4. Mintlify, [install.md](http://install.md) specification, [https://github.com/mintlify/install-md](https://github.com/mintlify/install-md)
5. Anthropic, "Code execution with MCP: building more efficient AI agents," [https://www.anthropic.com/engineering/code-execution-with-mcp](https://www.anthropic.com/engineering/code-execution-with-mcp)
6. Model Context Protocol documentation, [https://modelcontextprotocol.io/](https://modelcontextprotocol.io/)
7. LINE Developers, "Let AI read the documentation: Markdown display feature," [https://developers.line.biz/en/tips/2026/02/19/markdown-notebooklm/](https://developers.line.biz/en/tips/2026/02/19/markdown-notebooklm/)
8. Retool, "Copy as Markdown," [https://docs.retool.com/changelog/copy-as-markdown](https://docs.retool.com/changelog/copy-as-markdown)
9. Mintlify, "Almost half your docs traffic is AI," [https://www.mintlify.com/blog/ai-traffic](https://www.mintlify.com/blog/ai-traffic)
