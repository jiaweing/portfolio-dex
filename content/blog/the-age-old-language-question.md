---
title: "The age old language question"
date: "2025-12-03"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

Every few years developers rerun the same debate: what's the best language and framework to build with? The arguments used to be about performance benchmarks, community size, hiring pools, and personal taste. That's changed. LLMs now write a big chunk of our code, and that changes the maths.
The new answer is simple: **the best stack is the one LLMs are best at generating code for.** Right now that's **TypeScript, Next.js, and shadcn/ui**.
## The old debate is dead
For decades, picking a language or framework meant trade-offs that were mostly about *you*, the developer. How fast can *you* write code in it? How comfortable is *your* team with the tooling around it? How mature are the libraries *you* need?
Those questions still count, but they've been demoted. The biggest multiplier on your productivity today isn't your typing speed or how well you know a framework. It's how well an LLM can generate, debug, and iterate on code with you. When an AI assistant writes 50-80% of your boilerplate, the framework it understands best is the one you ship fastest with.
## Why LLM proficiency is the new north star
LLMs learn from training data. The languages and frameworks with the richest, most consistent, most current representation in that data get the best outputs. That creates a loop:
- **More training data** means the model knows the idioms, patterns, and edge cases well
- **Better outputs** mean more developers adopt the stack
- **More adoption** produces more open-source code, blog posts, and docs
- **More docs** feed into future training data
That's why chasing a niche framework costs you, however elegant it looks on paper. If the LLM trips up every third generation, you spend your time fixing AI mistakes instead of building features.
## TypeScript: the language LLMs understand best
TypeScript has come out on top in LLM-assisted development, and for good reasons:
### Types carry meaning the model can use
TypeScript's static types don't only stop bugs for humans. They **encode meaning** that LLMs can use. When a function expects a `UserId` branded type instead of a raw `string`, the model is far less likely to pass in a `BuildingId` by mistake. Types work as documentation that both humans and models read easily.
### JSON is native
LLM APIs run on JSON, for structured outputs and for function calling. TypeScript is the most natural language for expressing and validating JSON schemas. When the whole pipeline, from API calls to response parsing to database writes, thinks in JSON, there's less friction and fewer translation errors.
### Async-first by design
Streaming responses, parallel API calls, real-time updates: modern AI apps need all of these. JavaScript (and so TypeScript) was built around async from the start. Concurrency isn't bolted on.
### The tooling is massive
TypeScript keeps ranking among the most popular languages in developer surveys. There's so much TypeScript on GitHub, Stack Overflow, and in documentation that LLMs have seen more TypeScript patterns than almost any other language. The 2025 Stack Overflow Developer Survey backs this up, with TypeScript and AI tooling dominating the "most wanted" categories.
## Next.js + shadcn/ui: the stack that ships
If TypeScript is the language, **Next.js** is the framework and **shadcn/ui** is the component library that holds it together.
### Next.js gives structure LLMs thrive on
Next.js has strong conventions: file-based routing, server components, API routes, clear separation of concerns. LLMs do best when there are well-defined patterns to follow. An opinionated framework leaves less room for AI mistakes. Vercel has even published official LLM prompts and AI IDE setup guides for Next.js, tuning the framework for AI-assisted development on purpose.
### shadcn/ui is copy-paste by design
Traditional component libraries give you opaque packages to import. shadcn/ui gives you the source code. You copy components into your project and own them. That suits LLM workflows well:
- The model can read and change the full component source
- There are no hidden abstractions or version-specific APIs to trip over
- Components use Tailwind CSS and Radix UI primitives, both very well represented in training data
- The patterns are consistent and composable
### The full-stack story is coherent
Next.js handles routing, server-side rendering, and API endpoints. TypeScript gives you type safety across the whole stack. Tailwind CSS does styling. shadcn/ui supplies battle-tested components. Every layer speaks the same language, so an LLM can reason about the whole app without switching between different paradigms.
## How to pick
If you're starting a project today and want to build and ship fast, here's how I'd choose:
1. **Ask what LLMs are best at generating.** Check benchmarks, generate some sample code, see where the model produces clean output with few corrections.
2. **Look at the tooling, not only the language.** A language is only as good as the tools, libraries, and patterns around it. The richer they are, the more the LLM has to work with.
3. **Follow the momentum.** The stack winning today will have even better LLM support tomorrow, because more developers using it means more training data.
Right now that stack is **TypeScript + Next.js + shadcn/ui**. I'm not claiming it's the most elegant, or that TypeScript is the "best" language in some abstract sense. It's where strong typing that helps LLMs reason meets a huge pool of training data and a set of tools and conventions built for how we make software today.
The best language question was always about productivity. LLMs made the answer a lot more concrete.
## References
1. [Why I Choose TypeScript for LLM-Based Coding](https://medium.com/@tl_99311/why-i-choose-typescript-for-llm-based-coding-19cbb19f3fa2), Thomas Landgraf
2. [TypeScript: Popular, Enterprise Ready, and an Ideal Option for AI Application Development](https://p72.vc/perspectives/typescript-popular-enterprise-ready-and-an-ideal-option-for-ai-application-development/), Point72 Ventures
3. [The Unexpected Benefits of Using TypeScript with AI-Aided Development](https://pm.dartus.fr/posts/2025/typescript-ai-aided-development/), pmdartus
4. [TypeScript is the New Language of the AI Frontier](https://felix-arntz.me/blog/typescript-is-the-new-language-of-the-ai-frontier-and-im-excited/), Felix Arntz
5. [TypeScript vs JavaScript: AI Works Better with TS](https://www.builder.io/blog/typescript-vs-javascript), [Builder.io](http://Builder.io)
6. [Typescript and LLMs: Lessons Learned from 9 Months in Production](https://johnchildseddy.medium.com/typescript-llms-lessons-learned-from-9-months-in-production-4910485e3272), John Childs-Eddy
7. [LlamaIndex goes TypeScript: Boosting LLM Reliability](https://lumenalta.com/insights/llamaindex-goes-typescript-boosting-llm-reliability), Lumenalta
8. [LLM Prompts and AI IDE Setup for Next.js](https://github.com/vercel/next.js/discussions/81291), Vercel/Next.js GitHub
9. [My LLM Coding Workflow Going Into 2026](https://medium.com/@addyosmani/my-llm-coding-workflow-going-into-2026-52fe1681325e), Addy Osmani
10. [2025 Stack Overflow Developer Survey: Technology](https://survey.stackoverflow.co/2025/technology), Stack Overflow
11. [shadcn/ui: Next.js Installation](https://ui.shadcn.com/docs/installation/next), shadcn/ui Docs
