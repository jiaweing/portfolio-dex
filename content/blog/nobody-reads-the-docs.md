---
title: "Nobody reads the docs"
date: "2026-04-22"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: ["Documentation","Hallucinations","Agents","MCP","LLMs","OpenAI"]
---

For as long as software has existed, developers have skipped the docs. We skim the quickstart, copy the first snippet that looks right, and work out the rest by trial and error. It's a tradition as old as `man` pages.
Now the AI coding assistants we rely on do the same thing. They hallucinate APIs, guess at parameters, and confidently call methods that were deprecated three versions ago. The tools we built so we wouldn't have to read documentation are failing because of bad documentation.
Documentation is now the most important, and most ignored, thing in software.
## The hallucination problem is a documentation problem
When an AI assistant writes a function call that doesn't exist, it's tempting to blame the model. The cause is often simpler. The model was trained on a messy soup of StackOverflow answers from 2019, outdated blog posts and conflicting tutorials. When the official docs are thin, vague or buried, the model fills the gaps with plausible fiction.
A Bilkent University study found GitHub Copilot generates correct code only about 46% of the time, and ChatGPT roughly 65%. A 2023 Snyk survey reported that over 50% of organizations had outages or security issues because AI-generated code referenced outdated APIs. A Columbia Journalism Review study in March 2025 measured citation accuracy across AI assistants and found hallucination rates between 37% and 94% depending on the tool.
The models are smart enough. They're missing context. When the right information doesn't exist in a clear, structured, findable form, the model improvises, and improvisation in code means bugs.
Developers on forums describe the same thing over and over. They ask an AI assistant about a specific library, get an answer that looks legit, and it calls methods that were never in the API. Twenty minutes of debugging later they realize the function doesn't exist. The AI blended knowledge across versions, frameworks and sometimes made-up patterns.
## AI needs better docs than humans ever did
We're building AI to write code so we don't have to read documentation. The AI needs better documentation than humans ever did.
Humans cope with ambiguity. We read between the lines, check the date on a blog post, notice when something feels off. Language models don't. They need explicit, structured, unambiguous context to produce reliable output.
It gets worse with agent frameworks like the Model Context Protocol (MCP). MCP is an open standard for connecting AI applications to external systems, tools and data sources. When an agent needs to call an API, query a database or touch infrastructure, it relies on structured context to know what's available and how to use it. Bad docs stop the agent from doing its job at all.
As one engineering blog put it, agents are only as good as the context they're given. If a coding agent can't find the right tool, parameter or constraint, it guesses. A confident guess from an agent wired into your production systems is far worse than a wrong answer in a chat window.
## Documentation as infrastructure
Stop treating documentation as a nice-to-have and start treating it as infrastructure.
Tests are a useful comparison. A decade ago many teams treated tests as optional, something you wrote if you had time. Today most professional teams consider untested code unshippable. Tests aren't a favor to future developers. The system needs them to work.
Documentation is going the same way. If your docs aren't maintained, the AI tools your team relies on produce unreliable output. If your API reference is incomplete, every coding assistant that touches your library hallucinates the missing pieces. Documentation rot is now a production risk.
"Docs as code" (treating documentation with the same rigor as source code, with version control, peer review and automated validation) has been spreading through communities like Write the Docs and practices at companies like Google and GitHub. With AI agents in the loop, it moves from good practice to required infrastructure.
## What good docs look like in the age of AI
[AGENTS.md](http://AGENTS.md) is one answer. Created by OpenAI Codex, Cursor, Google's Jules, Amp and Factory together, and now stewarded by the Agentic AI Foundation under the Linux Foundation, [AGENTS.md](http://AGENTS.md) is a simple convention: a Markdown file at the root of your repo that gives AI coding agents the context they need. A README for agents.
Over 60,000 open-source projects already use it. The file usually covers setup commands, coding conventions, testing rules and constraints the agent can't work out from the code. It captures the tribal knowledge that normally lives in Slack threads and code reviews, the stuff a human mentor would tell you out loud but an AI agent will never ask about.
As one engineering manifesto put it: "A codebase without an [AGENTS.md](http://AGENTS.md) is a codebase that will be misunderstood. If the conventions aren't written down, they don't exist."
[AGENTS.md](http://AGENTS.md) is one piece. The wider principles for AI-friendly docs:
- **Structured schemas over prose.** Agents parse structure better than paragraphs. Type definitions, parameter tables and clear input/output specs beat narrative explanations.
- **Examples over explanations.** A working snippet tells an AI more than three paragraphs describing the same behavior.
- **Version-aware content.** Docs should make it obvious which version of an API or library they cover. Models blend knowledge across versions, so explicit versioning is a defense against hallucination.
- **Machine-readable formats.** OpenAPI specs, JSON schemas and typed interfaces give agents precise context. They're also easier to validate and keep in sync with the code.
## The companies winning at AI have exceptional docs
You can already see this in practice. The companies fitting AI into developer workflows best tend to be the ones with the best docs.
Stripe is the classic example. Its API docs are consistently called the gold standard, for human readability and for their structured, interactive design. Stripe built Markdoc, an open-source documentation framework, to make docs that are easy to author and easy for machines to parse. The API reference has runnable examples, test mode integration and version-specific content. It's no coincidence Stripe integrations tend to work well with AI coding assistants.
Cloudflare went further and published "skills" for AI agents: structured context files that help coding agents build on Workers, the Agents SDK and the wider Cloudflare Developer Platform. It also put serious work into its docs infrastructure, rebuilding [developers.cloudflare.com](http://developers.cloudflare.com) for consistency and discoverability.
That's a competitive advantage as well as developer relations. When every developer uses AI to write integration code, the platform with the best docs gets the best AI-generated code. Fewer support tickets, faster adoption, happier developers.
## Bad docs now break things fast
Documentation always mattered this much. Now the cost of neglecting it shows up immediately instead of slowly and invisibly.
When a human skips the docs, they might waste an afternoon. When an AI agent skips them, it might confidently ship broken code across a whole team's workflow. When a thousand agents all reference the same outdated tutorial, you get a wave of identical bugs everywhere.
Smarter AI won't fix this. Better documentation will, treated as a first-class engineering concern like tests, CI pipelines and monitoring, not an afterthought or a chore.
Nobody reads the docs. That was always true. Now the systems writing our code don't read them either, and they need to.
## References
1. [AGENTS.md](http://AGENTS.md)[ - A simple, open format for guiding coding agents](https://agents.md/)
2. [How to Build Your ](https://www.augmentcode.com/guides/how-to-build-agents-md)[AGENTS.md](http://AGENTS.md)[ (2026) - Augment Code](https://www.augmentcode.com/guides/how-to-build-agents-md)
3. [The AI Coding Agent Manifesto - Wix Engineering](https://medium.com/wix-engineering/the-ai-coding-agent-manifesto-c8f61629d677)
4. [Why AI Still Struggles with Deprecated APIs and How to Fix It - Redefined by AI](https://medium.com/@redefinedbyai/why-ai-still-struggles-with-deprecated-apis-and-how-to-fix-it-701d7b5a1a59)
5. [AI Hallucination Examples: A Catalog of What Goes Wrong and Why - Morph](https://www.morphllm.com/ai-hallucination-examples)
6. [What is the Model Context Protocol (MCP)?](https://modelcontextprotocol.io/docs/getting-started/intro)
7. [How Stripe builds interactive docs with Markdoc](https://stripe.dev/blog/markdoc)
8. [Cloudflare Skills for AI Agents - GitHub](https://github.com/cloudflare/skills)
9. [Docs as Code - Write the Docs](https://www.writethedocs.org/guide/docs-as-code/)
10. [Documentation in the age of AI: why context is the new code](https://medium.com/@jlcases/documentation-in-the-age-of-ai-why-context-is-the-new-code-003247818347)
11. [How to Fix API Integration for AI Coding Agents - APIMatic](https://www.apimatic.io/blog/fixing-ai-coding-agents-for-api-integration)
12. [We rebuilt Cloudflare's developer documentation - Cloudflare Blog](https://blog.cloudflare.com/new-dev-docs/)
