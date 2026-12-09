---
title: "I start any idea from Notion"
date: "2026-03-12T01:39:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Guide"]
tagColors: {"Guide":"yellow"}
postTags: []
---

When I get a new app idea, I don't open a code editor. I open Notion.
You've probably seen the meme. Someone opens an AI coding tool and types "build me a \$1M MRR app, make no mistakes." It's funny because it's true to where we are. With vibe coding and AI-assisted development, the barrier to *building* has never been lower. That's exactly why **planning matters more than ever**.
If you can spin up a full-stack app in a day, code isn't the bottleneck anymore. Clarity is. That's what Notion is for me. I don't write plans in it by hand. It's a structured layer where Notion AI does the thinking and my coding agent stays on track.
## Why I start in Notion, not in code
When an idea hits, I want to dive straight into building. I've learned the hard way that jumping in without a plan means wasted hours, half-built features, and apps that don't solve the problem I started with.
So I open a Notion page and talk to Notion AI. I describe the idea, and the AI helps me think it through: it asks clarifying questions, proposes approaches, and breaks things down. I'm not writing long planning docs. The AI does the heavy lifting and I steer.
Before I write a single line of code, I have a clear picture of the whole project, set up as tasks and to-dos my coding agent can actually work from.
I'm not being slow or overly careful. I'm being intentional.
## How I actually use Notion to plan an app
My process usually goes like this:
**1. Brain dump the idea with Notion AI**
I start a page and describe the app to Notion AI. What's the problem? What's the solution? Who would use it? The AI helps me explore the idea, asks questions I hadn't thought of, and starts organising my thoughts. I'm not writing walls of text. I'm having a conversation and letting the AI structure what comes out.
**2. Define the scope**
Notion AI helps me break the idea into features and prioritise them. What's the MVP? What can wait for v2? The AI proposes a breakdown, I refine it, and we go back and forth until the scope feels right. Notion is flexible here. The AI can rearrange blocks, nest pages, and build a hierarchy without friction.
**3. Assess the difficulty**
I never skip this step. For each feature, the AI and I work out how hard it'll be to build. Is it simple CRUD or does it need complex integrations? Does it need authentication, payments, or third-party APIs? This lets me estimate effort and spot blockers before they bite.
**4. Create a structured task list**
Once we know what to build, Notion AI turns the feature list into structured to-dos and tasks right in my workspace. Each task gets a status, priority, and context. That's my roadmap. It's also the source of truth my coding agent reads from.
**5. Connect to Claude Code over MCP**
This is where it comes together. My Notion workspace is connected to Claude Code through the Model Context Protocol (MCP). Claude Code can read my Notion tasks, see the current state of the project, and know exactly what to work on next. I don't copy-paste plans or re-explain context. Claude Code pulls it straight from Notion, and as it finishes tasks, the state stays in sync. Notion is the structured layer that keeps everything on track.
![](/content/blog/i-start-any-idea-from-notion/image-1.webp)
## What I get out of it
Experienced developers always say "think before you code," and not because they're slow. They've seen what happens when you don't.
Notion AI for planning plus MCP for execution gives me three things:
- **Clarity on scope.** Notion AI helps me pin down exactly what I'm building before I start. No feature creep, no wandering. The structured plan keeps me honest.
- **A realistic difficulty assessment.** Some ideas sound simple but are complex under the hood. Talking it through with the AI makes me face that early, not after I've sunk hours into building.
- **A live connection between planning and execution.** Because Claude Code reads directly from my Notion tasks over MCP, there's no handoff gap. The coding agent always knows the current state, what's done, what's next, and the context. It doesn't start from "build me an app." It starts from a structured, up-to-date task list with full context.
## Planning when vibe coding is the default
Vibe coding, a term AI researcher Andrej Karpathy coined in early 2025, means guiding an AI assistant to generate and refine code through conversation instead of writing it yourself. Claude Code, Cursor, Replit, and others let anyone build working software in hours instead of months.
The easier it is to build, the more it matters to know *what* to build. When building costs almost nothing, the quality of your thinking is the only real differentiator.
So I start in Notion, because Notion AI gives me unlimited access to frontier models for planning, and the MCP connection means the plan flows straight into execution. Notion holds the project state. Claude Code is the hands that build it.
## A practical example
Say I want to build a habit tracker. Instead of prompting a coding agent to build one right away, I'd open Notion and start a chat with Notion AI:
- What habits should it track?
- Do I need streaks, reminders, or analytics?
- Should it be a web app, a mobile app, or both?
- What's the simplest version that's actually useful?
The AI helps me work through these, pushes back on unnecessary complexity, and turns the answers into a clear plan. After 30 minutes I might realise I don't need a full app at all, just a simple daily checklist with a weekly summary. That saves me from building something overengineered that I'd abandon in a week.
Or I might realise the idea is bigger than I thought and needs phases. Either way, I find out in a conversation with Notion AI, not in a half-built codebase. And when I'm ready to build, Claude Code already has the task list waiting over MCP.
## Try it
If you're building apps with AI, developer or non-technical founder, try starting in Notion. Let Notion AI help you think through the idea, break it into pieces, and judge the difficulty. Let it build a structured task list. Then connect it to your coding agent over MCP and let execution run from there.
The meme says "build me a \$1M MRR app, make no mistakes." The actual no-mistake move is a structured planning layer your coding agent can read, so it always knows what to build next.
## References
1. Andrej Karpathy on vibe coding (2025), as documented by Google Cloud: [https://cloud.google.com/discover/what-is-vibe-coding](https://cloud.google.com/discover/what-is-vibe-coding)
2. Anthropic, "Introducing the Model Context Protocol," November 2024: [https://www.anthropic.com/news/model-context-protocol](https://www.anthropic.com/news/model-context-protocol)
3. Model Context Protocol, "What is MCP?": [https://modelcontextprotocol.io](https://modelcontextprotocol.io)
4. Notion for software project management, Shift Asia: [https://shiftasia.com/column/notion-for-software-project-management-a-comprehensive-guide/](https://shiftasia.com/column/notion-for-software-project-management-a-comprehensive-guide/)
5. Getting started with projects and tasks in Notion: [https://www.notion.com/help/guides/getting-started-with-projects-and-tasks](https://www.notion.com/help/guides/getting-started-with-projects-and-tasks)
