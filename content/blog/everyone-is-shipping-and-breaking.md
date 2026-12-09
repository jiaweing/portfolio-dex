---
title: "Everyone is shipping and breaking"
date: "2026-04-21T14:57:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Anthropic","Claude","OpenAI","Notion","Vibe Coding","Coding","Testing","Safety","Agents"]
---

Every tool I use and every platform I depend on now ships updates at a pace that would have been unthinkable a few years ago. Almost all of them break things along the way.
I saw a chart on X recently showing how many releases different AI companies pushed in a two-week window. Anthropic was on top. That tracks: it shipped 74 product releases in 52 days earlier this year. Fourteen came in March alone, alongside five outages. It was releasing faster than it could stabilize.
Everyone does it, not just Anthropic.
## The new normal is daily releases
AI has changed how fast software gets built. Ninety-two percent of US developers use AI coding tools daily. Forty-one percent of all code written globally is AI-generated. The vibe coding market, which barely existed in 2023, hit an estimated \$4.7 billion in 2026.
Ramp shipped 270 features in the first half of 2025, more than in all of 2024. It moved roughly three times faster across the company after getting 99.5% of employees onto regular AI use. Its internal coding agent, Inspect, now writes over half of all merged pull requests.
Anthropic's own engineers reportedly use Claude for about 60% of their work, so every release makes the next one faster to build. Ship, learn, ship again. The gap between companies that do this and those that don't grows every day.
OpenAI pushes ChatGPT updates constantly. Notion ships feature after feature. Claude Code has had over 170 updates since launch. The changelogs are so long that by the time you finish one, there's a new version.
## Faster at creating problems
Nobody riding the hype wants to admit it, but we got faster at breaking things too.
Uplevel tracked around 800 developers after they adopted Copilot. Pull request cycle time didn't improve in any meaningful way. Bugs went up 41%. Faros AI saw something similar across 10,000 developers: individual output up 21%, PRs up 98%, but review times up 91% and PR sizes up 154%. At the company level, any link between AI adoption and real performance metrics disappeared.

```mermaid
xychart-beta
  title "Faros AI: change after AI adoption (%)"
  x-axis ["Output", "PRs", "Review time", "PR size"]
  y-axis "Increase (%)" 0 --> 160
  bar [21, 98, 91, 154]
```

DX's research across 43,000 engineers at roughly 100 companies shows a messy picture. Quality outcomes range from big gains to serious declines. AI speeds up whatever engineering culture you already have. Solid practices get better. Shaky ones get worse, faster.
That matches what I see as a user. Something that works today might not work tomorrow, because a new update ships before the last one was properly tested. Notion Calendar updates practically every day. Claude's outages line up with big feature drops. Even OpenAI has had to pause features to focus on backend stability.
## Vibe coding and the testing gap
"Vibe coding" is mainstream now: describe what you want in plain language and let AI write the code. It's great for prototyping and a big deal for non-technical builders. It's also producing a mountain of code nobody fully understands.
A controlled study of 16 experienced open-source developers found they were 19% slower using AI tools on mature codebases. They had predicted they'd be 20% faster, and still believed they'd been faster after the study ended. How productive AI makes us feel and how productive it makes us are two different things.
When companies vibe code their way to production, the testing gap gets huge. You can generate in minutes code that used to take days. Review, testing and stabilization haven't sped up to match. The bottleneck has moved from writing code to understanding it, and AI is much worse at solving that.
## The trust cost of moving fast
Facebook's old motto was "move fast and break things." In 2026, Forbes ran a piece arguing it's time to retire it. Its point was sharp: what breaks isn't just code or process. It's trust, reliability, and users' confidence that the tool they depend on will work when they need it.
There's a Reddit thread titled "Notion's constant updates are so annoying" that sums up the user side. Another says "Anthropic: Stop shipping. Seriously." People are paying hundreds of dollars for tools that feel less reliable with every update. Anthropic's status page showed 98.73% uptime, a single nine, which is unacceptable for production tooling.
The funny part is that the companies shipping fastest are the ones building the tools that let everyone else ship fast. Anthropic ships Claude updates that break Claude Code, which developers use to ship updates that break their own products.
## What needs to change
I don't think the answer is to slow down. Companies that pause to perfect everything are getting beaten by the ones that iterate in public. That's the market right now.
But shipping fast with guardrails is very different from shipping fast without looking. The companies getting the best results from AI aren't just adopting tools. They're investing in engineering culture, code review, automated testing, and the infrastructure that catches problems before users do.
Notion published a detailed post on how it built CI guardrails to catch breaking schema changes automatically. That's the right instinct. You don't fight speed with slowness. You fight it with better systems.
The first wave of AI adoption made everything faster. The second wave, which we're entering now, has to make everything faster and more reliable. Companies that crack that will win. The ones that keep shipping and breaking will eventually lose the trust that made their products worth using.
Right now the tools for building have outrun the tools for verifying. AI can write code in seconds, but it can't yet reliably tell you whether that code breaks something three services away. Until that changes, every update is a gamble, and users are the ones placing the bets.
## References
1. [The AI Company That Ships Faster Than You Can Read the Changelog](https://tao-hpu.medium.com/the-ai-company-that-ships-faster-than-you-can-read-the-changelog-5cb08b8cbaea), Tao An, Medium
2. [Anthropic's madcap March: 14+ launches, 5 outages, and an accidental Claude Mythos leak](https://thenewstack.io/anthropic-march-2026-roundup/), The New Stack
3. [AI's impact on quality: A volatile, uneven landscape](https://getdx.com/blog/ais-impact-on-quality-a-volatile-uneven-landscape/), DX
4. [The 10x AI Developer is a Myth](https://paddo.dev/blog/ai-developer-productivity-myth/), [Paddo.dev](http://Paddo.dev)
5. [State of Vibe Coding 2026: Market Size, Adoption & Trends](https://www.taskade.com/blog/state-of-vibe-coding), Taskade
6. [6 Moments in 2025/2026 When AI Coding Tools Made Things Catastrophically Worse](https://medium.com/@coders.stop/6-moments-in-2025-2026-when-ai-coding-tools-made-things-catastrophically-worse-0d4315a1fd37), Coders Stop, Medium
7. [Why It's Time To Stop Saying "Move Fast And Break Things"](https://www.forbes.com/sites/hillennevins/2026/03/26/why-its-time-to-stop-saying-move-fast-and-break-things/), Forbes
8. [How Ramp built a full context background coding agent on Modal](https://modal.com/blog/how-ramp-built-a-full-context-background-coding-agent-on-modal), Modal
9. [How Notion catches breaking schema changes before they reach production](https://www.notion.com/blog/how-notion-catches-breaking-schema-changes), Notion
10. [Vibe coding statistics 2026: Adoption, productivity, and security data](https://www.hostinger.com/blog/vibe-coding-statistics), Hostinger
11. [METR: Early 2025 AI Experienced OS Dev Study](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), METR
