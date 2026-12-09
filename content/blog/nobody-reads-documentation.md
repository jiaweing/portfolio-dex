---
title: "Nobody reads documentation"
date: "2026-03-18"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

Every developer has been there. You spend a weekend writing thorough documentation for your project, with examples, edge cases and architecture diagrams. A week later someone opens a Slack thread: "Hey, how does the auth flow work?" You paste the link. They say thanks. They never click it.
Developers write docs nobody reads, then complain that nobody reads the docs. Readers aren't lazy. Documentation is almost always written for the wrong audience at the wrong time.
## The curse of knowledge
The person writing documentation knows too much, and the person reading it knows too little. Docs almost never close that gap well.
When you've built a system, everything feels obvious. You skip the assumptions in your mental model because you can't unsee them. You write "configure the middleware" as if the reader already knows which file to open, what format the config uses and why the middleware exists at all.
That's the curse of knowledge. Cognitive psychology research shows that once you know something, it's very hard to imagine not knowing it. Documentation authors consistently overestimate what readers already understand. You get docs that make perfect sense to the author and almost nobody else.
The gap grows over time. As software changes, docs drift further from reality. In fast-moving teams, especially Agile ones, keeping docs current is an afterthought. Tight deadlines and a focus on shipping push it down the list. The docs go stale, and stale docs can be worse than none, because they actively mislead.
## Developers don't read, they mine
Most documentation authors miss this: developers don't read docs like a book. They don't start at the top and work down. They show up with a specific problem, scan for the relevant section, grab what they need and leave.
As one developer put it, developers don't read your documentation, they mine it. They land on a page with a problem, find a code snippet, copy it and paste it into their IDE. If the snippet fails, they don't file a bug. They leave, probably for good.
So long, sequential documentation is a bad match for how developers take in information. Good documentation is scannable rather than comprehensive. It answers the question the reader showed up with.
## AI is eating documentation (and that might be fine)
In the last couple of years, developers have increasingly skipped docs and gone straight to ChatGPT or Claude. Need to understand an API endpoint? Ask the AI. Confused by an error? Paste it into a chat. Want a working example in your language? The AI writes one in seconds.
Is that bad? It feels like a failure of documentation. It might also be documentation finally meeting developers where they are. Chatbots do several things docs struggle with: they speak plain language, they don't make you feel stupid for basic questions, they adjust to your level, and they give you a working example for your exact situation.
The catch is that AI can be confidently wrong. It hallucinates features that don't exist, suggests deprecated APIs and misses edge cases, the exact opposite of what good docs should do. AI is most useful for making technical concepts easier to get into. It complements docs. It doesn't replace them.
Some companies are already building on this. Tools like DocsBot and Mintlify put AI layers on top of existing documentation, using retrieval-augmented generation to ground answers in the actual source. The docs become the database and the AI becomes the interface. Users get conversational answers without the AI making things up, because every answer is tied to verified content.
So "reading the docs" may soon mean asking a question and getting a precise, sourced answer instead of scrolling a 40-page reference guide. The documentation still matters. It stops being what the user sees.

```mermaid
flowchart LR
    A[Developer question] --> B[AI chat layer]
    B --> C["Retrieval (RAG)"]
    C --> D[(Verified docs)]
    D --> C
    C --> E[Sourced answer]
```

## The hierarchy of useful documentation
Documentation formats aren't equal. If you've spent time around developer tools, you probably already rank them like this:
1. **A working example.** Nothing beats code you can copy, run and modify. Without this, everything else is window dressing.
2. **A 30-second video.** A short screen recording of the thing working removes ambiguity faster than any written explanation.
3. **A well-structured README.** Clear sections, a quick-start guide and a table of contents go a long way.
4. **Walls of text.** Last. Detailed prose has its place, but it should never be the first thing a developer hits.
The best documentation feels less like a manual and more like a product. It has structure, it anticipates questions, and it respects the reader's time.
## Why open source lives or dies by docs
In open source, documentation quality is existential. Adoption starts at the README. A developer lands on your GitHub repo, scans the README for 30 seconds and decides whether to spend more time. If it's confusing, thin or clearly outdated, they move on. The code could be brilliant. Doesn't matter.
Clear, well-structured docs lower the barrier to entry and make it easier to understand and start using a project. Installation instructions, usage examples and integration guides drive adoption. After that, docs drive collaboration. Contributors with accurate, current docs can write code, submit bug fixes and improve the project.
The projects that win are often the ones easiest to start with, not the ones with the best code.
## The docs that work
A few companies have become the reference for developer docs done right. Worth looking at what they do differently.
**Stripe** is the gold standard. Ask any developer which company has the best documentation and Stripe is the most common answer. The content is good, but the structure and built-in functionality are what set it apart. You can switch programming languages seamlessly. Examples are pre-filled with data from your own Stripe account, so they mean something immediately. The docs feel more like an interactive tutorial than reference material. Stripe built a custom Markdown-based syntax called Markdoc to power them, and open-sourced it. They also built doc quality into engineering culture, including it in career ladders and performance reviews. At Stripe, writing good docs is part of the job.
**Supabase** takes a similar developer-first approach. Its docs include interactive examples, and the writing assumes you're smart but new to the tool. The quick-starts get you from zero to a working project in minutes, which is exactly what a developer judges when deciding whether to adopt something. The docs also benefit from sitting on top of a product designed around developer experience: clean dashboard, solid CLI, logical abstractions.
**Vercel** rounds out the trio by fitting tightly into developer workflows. Its docs focus on closing the gap between reading and doing. Git-based workflows, automatic preview deployments and a platform that "just works" mean the docs rarely need to explain workarounds or edge cases. When the product is intuitive, the docs have an easier job.
All three treat documentation as a product, not an afterthought.
## Docs-as-code: treating docs like they matter
The "docs-as-code" idea is simple: write and maintain documentation with the same tools and processes as code. Version control with Git, plain text markup like Markdown, code review on every change, automated testing and deployment.
The approach, pushed by the Write the Docs community and adopted by more and more engineering teams, gives writers and developers shared ownership of docs. It enables useful workflows. You can block merging a feature until it includes doc updates, which gets developers writing about features while they're fresh. When code gets reviewed, docs get reviewed. When code deploys, docs deploy.
The bigger change is treating docs like a product with real metrics. Look at impact instead of page views. Where do users drop off? Which searches return nothing? Which code samples fail? Which tutorials don't get finished? Measure those and you can iterate on docs the way you iterate on the product.
Most teams fall short here. They write the docs once and call it done. Documentation rots like software does. The only way to keep it useful is to maintain it continuously, and the only way to justify that is to measure its impact.
## The incentive problem
None of this is really about developers being bad writers or readers being lazy. It's incentives. In most engineering orgs, shipping code gets rewarded and writing docs doesn't. There's no promotion track for the engineer who keeps beautiful, thorough docs. No sprint points for rewriting a confusing README.
Stripe figured this out early. It made doc quality part of engineering culture, not a separate job for a technical writing team after the fact. Leadership set the tone and the career ladder reinforces it.
Until more organizations do the same, documentation will keep being written by people who know too much, for people who know too little, at a time when neither side has a reason to close the gap.
## What works
If you're building something and want people to use your docs, the evidence points to six things.
**Start with a working example.** Before writing a single paragraph of explanation, make sure there's code someone can copy and run.
**Write for the scanner, not the reader.** Clear headings, short paragraphs, most important information first. Nobody reads your docs top to bottom.
**Keep docs close to code.** The further docs live from the codebase, the faster they go stale. Docs-as-code is a practical fix for that.
**Measure what counts.** If you don't know which pages people visit, where they drop off, or what they search for and can't find, you're flying blind.
**Meet developers where they are.** Maybe that's an AI chatbot on top of your docs. Maybe a Discord community. Maybe a two-minute video. Almost certainly not a 50-page PDF.
**Make documentation part of the job.** If your culture treats docs as optional, they'll be optional. Build them into code review, career ladders and the definition of done.
People do read documentation. Most of it isn't written to be read.
## References
1. Write the Docs, "Documentation as Code," [https://www.writethedocs.org/guide/docs-as-code.html](https://www.writethedocs.org/guide/docs-as-code.html)
2. Stack Overflow Blog, "Why do developers love clean code but hate writing documentation?" [https://stackoverflow.blog/2024/12/19/developers-hate-documentation-ai-generated-toil-work/](https://stackoverflow.blog/2024/12/19/developers-hate-documentation-ai-generated-toil-work/)
3. Mintlify, "How Stripe creates the best documentation in the industry," [https://www.mintlify.com/blog/stripe-docs](https://www.mintlify.com/blog/stripe-docs)
4. Mintlify, "New Devs Don't Read Docs? Maybe It's Not Their Fault," [https://www.mintlify.com/blog/new-devs-dont-read-docs-maybe-its-not-their-fault](https://www.mintlify.com/blog/new-devs-dont-read-docs-maybe-its-not-their-fault)
5. DEV Community, "The Role of Documentation in Open Source Success," [https://dev.to/opensauced/the-role-of-documentation-in-open-source-success-2lbn](https://dev.to/opensauced/the-role-of-documentation-in-open-source-success-2lbn)
6. Compositecode Blog, "Treating Documentation as a Product," [https://compositecode.blog/2025/12/03/treating-documentation-as-a-product/](https://compositecode.blog/2025/12/03/treating-documentation-as-a-product/)
7. Mintlify, "How and why you should adopt Docs as Code," [https://www.mintlify.com/blog/adopt-docs-as-code](https://www.mintlify.com/blog/adopt-docs-as-code)
8. DEV Community, "ChatGPT vs Documentation," [https://dev.to/peboycodes/chatgpt-vs-documentation-3ma5](https://dev.to/peboycodes/chatgpt-vs-documentation-3ma5)
