---
title: "The building block economy"
date: "2026-04-18T22:34:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Agents","LLMs","Frameworks","Open Source","SaaS","Economics","Security","Documentation","Coding","DevTools"]
---

Software has always been built on layers of abstraction. We stand on the shoulders of libraries, frameworks, and protocols that someone else wrote so we don't have to. But the way software gets composed, who composes it, and how fast it happens has changed, and that reshapes what it means to build, maintain, and ship software.
Mitchell Hashimoto, creator of Terraform and Ghostty, recently coined the term "the building block economy" to describe this shift. His thesis: the most effective way to build software and get massive adoption is no longer through high-quality standalone applications, but through building blocks that enable others to assemble their own solutions at speed.
He's not wrong.
## The factory floor has changed
AI is really good at gluing together well-documented, proven components. It prefers to reach for existing building blocks over writing things from scratch. And the results are functional.
Humans have always preferred to build on top of existing primitives too. The difference is that the barrier to entry, understanding how those pieces fit together, used to be high enough to limit who could do it. That barrier is now largely gone. An AI coding agent can read documentation, pull in dependencies, wire up integrations, and produce working software in minutes. The "factory" of software production has become agentic, and its output is enormous.
Hashimoto saw this firsthand with Ghostty, his terminal emulator. The Ghostty GUI app took 18 months to reach one million daily macOS update checks. But libghostty, the cross-platform library that powers it, reached multiple millions of daily users in just two months. The building block outpaced the application. Projects like Rootshell (a terminal for iPhone and iPad) and experimental integrations with VS Code's xterm.js are already built on top of libghostty, each solving problems the original app never needed to address.
The pattern isn't unique to Ghostty.
## Building blocks everywhere
Think about the tools that define modern software development. Next.js, Tailwind CSS, Stripe, Vercel, shadcn/ui. They're popular because they're composable as much as because they're good. They're designed to be assembled, mixed, and reconfigured by both humans and AI agents alike.
The API economy anticipated this trend years ago. Stripe built a payment primitive, not only a payment processor. Twilio built communication building blocks, not a call center. These companies succeeded because they made it trivially easy for others to compose new experiences on top of their infrastructure.
What's different now is the speed and scale of composition. The composable applications market was valued at roughly \$6.4 billion in 2024 and is projected to reach \$31.5 billion by 2034, growing at over 17% annually. That growth reflects enterprises are moving from monolithic systems to modular, API-first designs built from interchangeable components.
And AI is accelerating this transition. When your coding agent can spin up a new SaaS starter with Postgres, Stripe, Tailwind, and authentication in a single prompt, the economics of software creation change.
## Imports up, exports up
Hashimoto's framing: imports are up, and exports are up.
On the import side, software projects are pulling in more dependencies than ever. AI agents naturally gravitate toward existing, well-documented packages rather than reimplementing functionality from scratch. That makes good, well-maintained building blocks more valuable.
On the export side, the sheer volume of software being produced has exploded. Not all of it is good, and the risks are real: security vulnerabilities from poorly understood dependencies, instability from code that nobody fully comprehends, and a growing disconnect between the people shipping software and the people who understand how it works.
The positives are substantial too. The quality bar for niche software is lower in a good way. A tool targeting a handful of users doesn't need to weigh every feature against every other feature the way a mainstream application does. You can ship faster and more loosely. Awareness of building blocks grows as niche communities adopt and adapt them. And maintenance becomes more sustainable when you can say "no" to feature requests because you're offering the means of production, not a finished product.
R&D gets outsourced too. When thousands of people are forking, extending, and experimenting with your building block, you get to observe working proof of concepts before deciding what to bring back to the mainline. Less talk, more walk.
## The spectrum of responses
Not everyone is celebrating. Responses range from resistance to full embrace.
On one end, there are developers creating what Hashimoto calls "enclaves." Drew DeVault's decision to fork Vim, stripping it back to version 8.2 before the introduction of Vim9 Script and taking a stand against AI-generated code contributions, is a clear example. It's a principled position: protect the craftsmanship of software by rejecting the chaos AI-assisted development brings.
On the other end, there are people like Steve Yegge, who built Gas Town as an orchestration layer for swarms of AI coding agents and then expanded it into "the Wasteland," a federated network where thousands of Gas Town users collaborate on building software at breakneck speed. Yegge's thesis is that the cost of software development has dropped below minimum wage, and the right response is to lean all the way in.
Most of us sit somewhere in between. We use AI tools daily but still care about code quality. We reach for building blocks but still want to understand how they work. We appreciate the speed but worry about the fragility.
## What this means for how we build
If the building block economy is real, and the evidence says it is, a few things follow for anyone who writes or ships software.
**Design for composability.** If you're building a library, framework, or tool, think about how it will be consumed by both humans and AI agents. Clear documentation, well-defined APIs, and modular architecture decide whether your project becomes a building block or gets ignored.
**Invest in understanding.** The barrier to assembling software is gone, but the barrier to understanding it shouldn't be. The developers who thrive in this economy will be the ones who can reason about the systems they compose, debug them when they break, and make informed decisions about which building blocks to trust.
**Embrace the mainline-plus-ecosystem model.** Hashimoto's insight about Ghostty is instructive. The mainline application isn't disappearing. It's becoming more stable and more purposeful, thanks to a much larger and more diverse ecosystem of users and contributors. Building a great application and offering it as a building block aren't mutually exclusive.
**Accept the trade-offs.** More software means more surface area for bugs, vulnerabilities, and misunderstandings. Don't stop building. Invest in better tooling for security, observability, and governance at the building-block level.
## It has already happened
AI coding agents already prefer proven components over bespoke code. Open-source building blocks already grow faster than the applications built on top of them. The composable architecture market is already expanding at double-digit rates.
Whether you're building the blocks, assembling them, or maintaining the systems that emerge from their combination, the question is where you position yourself.
## References
1. Mitchell Hashimoto, ["The Building Block Economy"](https://mitchellh.com/writing/building-block-economy), April 2026
2. Ghostty official documentation, ["About Ghostty"](https://ghostty.org/docs/about)
3. Ghostty 1.3.0 release notes, ["libghostty roadmap"](https://ghostty.org/docs/install/release-notes/1-3-0)
4. Drew DeVault, ["A eulogy for Vim"](https://drewdevault.com/2026/03/25/2026-03-25-Forking-vim.html), March 2026
5. Steve Yegge, ["Welcome to the Wasteland: A Thousand Gas Towns"](https://steve-yegge.medium.com/welcome-to-the-wasteland-a-thousand-gas-towns-a5eb9bc8dc1f), March 2026
6. Precedence Research, ["Composable Applications Market Size"](https://www.precedenceresearch.com/composable-applications-market)
7. JetSoftPro, ["Composable Software in 2025: Why Modular Architectures Are Winning"](https://jetsoftpro.com/blog/composable-software-modular-architecture-2025/)
8. Infosys, ["APIs: Building blocks for a digital economy"](https://www.infosys.com/iki/perspectives/api-building-blocks.html)
