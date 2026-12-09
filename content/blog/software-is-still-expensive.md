---
title: "Software is still expensive"
date: "2026-04-28T18:48:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Agents","LLMs","Coding","Security","Economics","Productivity"]
---

You might think the cost of shipping software has dropped to near zero. AI writes code, generates tests and scaffolds whole features in minutes. The tooling has never been better. So why does building good software still feel so expensive?
Because it is. The hard parts of software were never about typing faster.
## The illusion of cheap
The story is seductive. AI coding assistants are everywhere: 91% of software companies use AI tools across their development lifecycle, and 61% expect AI to cut project budgets by 10 to 25%. GitHub Copilot, Cursor, Claude and a growing list of agents produce working code in seconds. Squint and it looks like software is about to be free.
Producing code was never the bottleneck. Understanding the problem, designing the right solution, handling edge cases, coordinating across teams, and maintaining the thing for years after launch: that's where the cost is. AI hasn't touched most of it.
A METR study found that experienced developers who believed AI made them 20% faster were 19% slower when measured. Feeling faster and being faster aren't the same.
## AI ships bugs faster too
AI-generated code has more defects, not fewer. CodeRabbit's analysis of millions of pull requests found AI-generated code has 1.7 times more bugs than human-written code. Another study found 45% of AI-generated code has security flaws, with Java implementations failing over 70% of the time. Nearly 27% of AI-generated programs give incorrect outputs, and about half have maintenance issues.
Silent logic failures, the kind that pass tests and break in production, make up 60% of faults in AI-generated code. They're the worst kind of bug. They don't announce themselves. They quietly corrupt data, return wrong results and wear down trust.
Stack Overflow's 2025 developer survey shows the tension: 84% of developers use or plan to use AI tools, but only 29% trust them. Usage up, trust down. That gap says a lot.
## The new cost centres
AI hasn't removed costs. It moved them. Companies now pay for a whole category of things that didn't exist before.
**Code review is harder.** A developer who writes code understands the tradeoffs they made. When AI writes it, someone still has to check those tradeoffs, usually without the context the author would have had. One senior engineer said every PR now has 10+ changes and irrelevant formatting updates: code that looks right but was never really thought through. The New York Times reported that companies can't hire enough application security engineers to watch AI-generated code, with one adviser saying there aren't enough on the planet to meet what American companies alone need.
**Testing gets more expensive.** More code means more surface area to test. AI can write tests too, but they often test the implementation instead of the behaviour and miss the edge cases that matter. You still need people who know the domain to decide what to test and what "correct" means.
**Technical debt piles up faster.** AI optimises for getting something working now. It doesn't ask whether a pattern will scale, whether it clashes with the existing architecture, or whether someone will need to understand it in six months. MIT Sloan Management Review warns that careless use of AI coding tools creates technical debt that compounds. When 50% of software budgets are already wasted on bug fixes in badly run projects, adding code faster doesn't help.
**Tooling costs add up.** AI tools aren't free. Licences, API usage, compute and training for a team of 100 developers can run \$40,000+ a year in direct costs alone. The Pragmatic Engineer's survey found the cost trajectory is widely seen as unsustainable. Heavily subsidised enterprise plans come with vendor lock-in, and experienced engineering leaders remember cloud providers playing the same game: subsidise for a few years, then raise prices once customers are locked in.
## Hard problems are still hard
Distributed systems are still hard. Security is still hard. Performance at scale is still hard. Building software that solves the right problem for real users is still hard.
AI is good at the mechanical parts of programming, the parts that were already getting easier with better frameworks and tools. It doesn't help with what makes software expensive: understanding requirements, making architecture calls, debugging production at 2 AM, migrating systems without downtime, or coordinating a team of people with different mental models of the codebase.
Those are judgment problems, not typing problems. Judgment is exactly what AI lacks.
## Fewer engineers, better equipped
AI tools are useful. I'm not arguing against them. What we need is fewer engineers who are better equipped and more skilled, not less.
An engineer with AI can produce more output. More output only means more value when the engineer has the judgment to point it in the right direction. Writing code was never the hard part. Knowing what code to write, and what not to write, matters more than ever.
The developer is turning from writer into conductor. You direct AI output, review it hard, catch what it misses, and make the architecture calls that decide whether the software works in production. That's a differently skilled job, not a less skilled one.
## The real equation
Software costs were never mainly about the labour of writing code. They were about the labour of thinking clearly about complex problems. AI made the writing cheaper, which is great. The thinking costs as much as it ever did.
If anything AI raises the stakes. Moving faster means mistakes compound faster. More code means more to maintain. Easier creation means more gets built that shouldn't have been.
The companies that build great software now won't be the ones that swapped their engineers for AI. They'll be the ones that gave their best engineers better tools and the time to use them properly.
Software is still expensive. The cost sits in different places now.
## References
1. GoodFirms, "91% of Software Companies Use AI to Cut Development Costs in 2026" ([link](https://finance.yahoo.com/news/goodfirms-survey-91-software-companies-133000343.html))
2. METR, "Early 2025 AI Experienced OS Dev Study" ([link](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/))
3. CodeRabbit, "State of AI vs Human Code Generation Report" ([link](https://coderabbit.ai/blog/state-of-ai-vs-human-code-generation-report))
4. Ranger, "Common Bugs in AI-Generated Code and Fixes" ([link](https://www.ranger.net/post/common-bugs-ai-generated-code-fixes))
5. Stack Overflow, "Mind the Gap: Closing the AI Trust Gap for Developers" ([link](https://stackoverflow.blog/2026/02/18/closing-the-developer-ai-trust-gap/))
6. The New York Times, "The Big Bang: A.I. Has Created a Code Overload" ([link](https://www.nytimes.com/2026/04/06/technology/ai-code-overload.html))
7. MIT Sloan Management Review, "The Hidden Costs of Coding With Generative AI" ([link](https://sloanreview.mit.edu/article/the-hidden-costs-of-coding-with-generative-ai/))
8. The Pragmatic Engineer, "The Impact of AI on Software Engineers in 2026" ([link](https://newsletter.pragmaticengineer.com/p/the-impact-of-ai-on-software-engineers-2026))
9. MIT Technology Review, "AI Coding Is Now Everywhere. But Not Everyone Is Convinced" ([link](https://www.technologyreview.com/2025/12/15/1128352/rise-of-ai-coding-developers-2026/))
10. Forbes, "The Hidden Cost of Bad Software Practices" ([link](https://www.forbes.com/councils/forbestechcouncil/2025/03/28/the-hidden-cost-of-bad-software-practices-why-talent-and-engineering-standards-matter/))
11. DX, "Total Cost of Ownership of AI Coding Tools" ([link](https://getdx.com/blog/ai-coding-tools-implementation-cost/))
