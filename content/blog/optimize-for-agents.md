---
title: "Optimize for agents"
date: "2026-03-23T23:50:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
pinned: true
---

It's a strange thing to think about. We spent years building walls to keep bots out. CAPTCHAs, rate limiters, IP blockers. Bots scraped content, spammed forms, and gamed rankings, so we learned to treat automated traffic as hostile by default.
Now most of us talk to a bot every day. We ask it to summarize documents, compare products, plan trips, and write code. More people are doing it, and each of them is doing it more often.
That changes how we build products, structure data, and think about being visible online.
## We used to block bots, now we need to welcome them
The old playbook was simple: if it's not human, block it. CAPTCHAs were the universal checkpoint. But AI agents keep getting better at mimicking humans, and traditional CAPTCHAs are losing their bite. Research from MBZUAI shows current agents still struggle with modern CAPTCHA challenges, but the gap is closing fast. Companies like HUMAN Security already push behavioral analysis over static challenges: mouse movements, typing speed, and interaction patterns instead of asking you to click on traffic lights.
The bigger problem is that blocking all bots is a bad default now. When a ChatGPT agent visits your site to help a user find a product, that's not an attack. That's a potential customer. The most valuable traffic on your website might soon come from machines acting for humans.
Companies need to rethink bot strategy from scratch. Not every automated visitor is a threat. Some of them carry wallets.
## Agentic commerce is already here
This is already happening. According to McKinsey, around 50 percent of Google searches already include AI summaries, and that should pass 75 percent by 2028. By then, an estimated \$750 billion in US revenue will flow through AI-powered search. The IAB found that 38 percent of consumers already use AI when shopping, and 80 percent expect to use it more.
At NRF 2026, agentic commerce dominated. Microsoft announced AI shopping experiences, Google introduced its Universal Commerce Protocol, and Stripe talked up how agents open new markets for retailers. AI agents are becoming the middleman between customers and products.
In practice, your product page isn't only read by humans anymore. An agent might evaluate your offering, compare it with competitors, and make a recommendation without a human ever visiting your site. If the agent can't parse your data, you're invisible.
## The new SEO is convincing agents, not just humans
Traditional SEO optimized for search crawlers, and those crawlers ran on fairly simple rules: keywords, backlinks, metadata. AI agents understand context, judge quality, and synthesize information across sources.
So we're no longer just convincing a human that our product is good. We have to convince the agent doing research on that human's behalf. As more people hand off discovery and decisions to AI, the agent's opinion is the one that counts.
A few practical changes:
- **Structured data matters more than ever.** Schema markup, clean metadata, and well-organized content help agents understand what you offer without guessing.
- **Content needs to be comprehensive and authoritative.** AI agents prefer thorough coverage of a topic on one page over thin content spread across many. Semantic clustering, where related concepts sit close together, helps agents process your content within their context windows.
- **Your reputation across the web matters.** Agents pull from multiple sources. Consistent, positive mentions on third-party sites, reviews, and documentation all feed into how an agent rates you.
Companies that make themselves legible and trustworthy to AI agents will have a real edge over those still optimizing only for human eyeballs.
## WebMCP and the agent-ready web
The most concrete development here is WebMCP, which Google shipped as an early preview in Chrome 146 in February 2026. WebMCP lets websites expose structured tools directly to AI agents through the browser. Instead of an agent scraping HTML and guessing where the search bar is, the site declares exactly what actions exist: search products, book a flight, add to cart.
It works through three mechanisms: discovery (what tools does this page offer?), JSON schemas (what inputs and outputs does each tool expect?), and state management (tools appear and disappear with context, like a checkout button that only shows when the cart has items).
It's the difference between handing someone a map and dropping them in a foreign city with no signs. WebMCP gives agents the map.
Google's Chrome team describes WebMCP and MCP as complementary. MCP handles server-side integrations: core business logic, data retrieval, background tasks. WebMCP handles the browser layer, letting agents work with what the user actually sees. Together they cover the full stack for agent-to-website communication.
```mermaid
flowchart LR
    A["AI agent"] --> B["WebMCP (browser layer)"]
    A --> C["MCP (server side)"]
    B --> D["Page tools: search, book, add to cart"]
    C --> E["Business logic, data, background tasks"]
```
It's still early. WebMCP needs Chrome 146 and sits behind a feature flag. But the direction is obvious, and building for it now means you're ready when it goes mainstream.
## Optimize internally too
The external side gets most of the attention, but there's an internal question that matters just as much: how do you set up your own systems for agents?
That doesn't mean giving agents direct database access. That's a security and governance nightmare. It means thinking about how your data is structured so agents can read, query, and act on it well.
A few areas to look at:
- **APIs over raw access.** If you have a REST API or GraphQL endpoint, you already have a starting point. Agents work well with structured, well-documented endpoints.
- **MCP servers for internal tools.** The Model Context Protocol isn't only for external products. Teams are building MCP servers for internal databases, documentation, and workflows, so agents can help with operations without touching raw infrastructure.
- **Clean, consistent data formats.** Agents struggle with the same things humans do: inconsistent naming, missing fields, ambiguous relationships. The cleaner your data, the more useful agents get.
- **CLI tools and automation hooks.** Command-line interfaces and webhook-based automation give agents concrete entry points into your systems.
Organizations that make their internal data agent-friendly will find AI tools far more useful everywhere, not just in customer-facing apps.
## Start today
It's tempting to wait for standards and best practices to settle. But the shift is happening now, and early movers compound their lead.
What you can do today:
1. **Audit your bot policy.** Are you blocking traffic that could be valuable? Review your CAPTCHA and bot-mitigation setup with AI agents in mind.
2. **Add structured data.** Implement schema markup, clean up your metadata, and make sure your content is machine-readable.
3. **Expose an API.** If you don't have one, start simple. Even a basic REST endpoint makes your product easier for agents to use.
4. **Look into MCP.** Whether that's an MCP server for your product or experimenting with WebMCP on your website, the protocol is becoming the standard for agent integration.
5. **Fix your data hygiene.** Internally, clean and consistent data is the foundation for everything else. Start there.
The internet is being rebuilt around agents. The sites and products that are easy for AI to find, understand, and use will come out ahead.
## References
1. McKinsey, "New front door to the internet: Winning in the age of AI search" (2025), [mckinsey.com](http://mckinsey.com)
2. McKinsey, "The agentic commerce opportunity: How AI agents are ushering in a new era for consumers and merchants," [mckinsey.com](http://mckinsey.com)
3. Stripe, "The three biggest agentic commerce trends from NRF 2026," [stripe.com](http://stripe.com)
4. Google Chrome Developers, "WebMCP is available for early preview" (February 2026), [developer.chrome.com](http://developer.chrome.com)
5. Google Chrome Developers, "When to use WebMCP and MCP," [developer.chrome.com](http://developer.chrome.com)
6. Search Engine Land, "WebMCP explained: Inside Chrome 146's agent-ready web preview," [searchengineland.com](http://searchengineland.com)
7. Forbes, "Google Ships WebMCP, The Browser-Based Backbone For The Agentic Web" (February 2026), [forbes.com](http://forbes.com)
8. VentureBeat, "Google Chrome ships WebMCP in early preview, turning every website into a structured tool for AI agents" (February 2026), [venturebeat.com](http://venturebeat.com)
9. MBZUAI, "CAPTCHAs aren't just annoying, they're a reality check for AI agents" (November 2025), [mbzuai.ac.ae](http://mbzuai.ac.ae)
10. Forbes, "Why AI Agents Demand A Reconsideration Of Fraud Prevention" (March 2025), [forbes.com](http://forbes.com)
11. Anthropic, "Introducing the Model Context Protocol" (November 2024), [anthropic.com](http://anthropic.com)
12. eMarketer, "How agentic AI will reshape shopping in 2026," [emarketer.com](http://emarketer.com)
13. Stridec, "How to Build a Content Optimization Strategy for AI Agents in 2026," [stridec.com](http://stridec.com)
