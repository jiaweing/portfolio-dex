---
title: "How I use Notion to code"
date: "2026-03-11T01:39:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Guide"]
tagColors: {"Guide":"yellow"}
postTags: []
---

Notion is not a code editor. It can't run a build, lint a file, or autocomplete an import. But over the past few months it has become one of the most important tools in my coding workflow, and I don't write any code in it.
The reason is simple. Notion gives me unlimited AI chats on the best frontier models right now, including Claude Opus 4.6 and Gemini 3.1 Pro. So instead of burning my Claude Code usage limits on planning and thinking, I do that work in Notion AI, where I can go back and forth as much as I want without worrying about cost.
This is how I set it up.
## The problem with using coding agents for planning
Claude Code and OpenCode are great for hands-on coding. They read your codebase, edit files, run commands, and ship changes. But they have usage limits, and every message eats into that budget.
Planning takes a lot of back-and-forth. You can spend dozens of messages thinking through an approach before writing a single line. Architecture decisions, tradeoffs, edge cases, sequencing. All of it is useful thinking, and none of it needs your terminal or filesystem. Using a coding agent for that is like hiring a carpenter to help you sketch a blueprint.
I wanted to split the *thinking* from the *doing*. Notion ended up being the right place for the thinking.
## Why Notion AI works for code planning
Notion AI now includes Claude Opus 4.6, which Anthropic describes as a major leap for agentic planning. It breaks complex tasks into subtasks, reasons through edge cases, and gives structured output. For planning code, that's what I need.
The AI is built into the workspace, not stuck in a sidebar. I can run a long conversation where I keep refining an implementation plan, and the AI can write structured to-do lists, update pages, and turn my thinking into something I can act on.
A typical session:
1. I describe the feature or problem I'm working on
2. Opus 4.6 asks clarifying questions and proposes an approach
3. We go back and forth refining the plan, breaking it into concrete steps
4. The AI writes a structured to-do list with implementation steps directly in my Notion workspace
By the time I switch to my coding agent, I already have a clear plan. The coding agent executes. It doesn't explore.
## Connecting Notion to my codebase with MCP
The big improvement came when I connected Notion AI to my actual dev tools with the Model Context Protocol (MCP). MCP is an open standard from Anthropic that lets AI apps connect to external systems through one interface. Think of it as a USB-C port for AI: one protocol that works across tools and data sources.
Through MCP, my Notion AI chats can connect to:
- **Claude Code and OpenCode** for context about what's currently happening in my terminal sessions and coding agents
- **GitHub** to read my existing codebase, pull requests, and repository structure
So when I plan in Notion, the AI isn't guessing. It pulls real context from my codebase. If I ask it to plan a refactor, it looks at the current code structure. If I'm designing a new feature, it can reference patterns already in my repo.
That context is what turns generic advice into a plan that fits my project.
## How MCP bridges the gap
MCP uses a client-server setup. AI apps are MCP clients, and external tools expose what they can do through MCP servers. It's built on JSON-RPC 2.0 and gives AI a standard way to call functions, fetch data, and talk to services.
In practice, setup means configuring MCP servers for the tools I want connected. GitHub's MCP server lets the AI search issues, read files, and browse the repo structure. My coding agents expose their own context through MCP too, so every tool sees the same picture.
I don't need a custom integration for every pairing. Once MCP is configured, any client that supports the protocol can use the same tools and data.
## The workflow in practice
This is what a normal dev session looks like for me now:
**Phase 1: Plan in Notion**
I open a Notion page and start a conversation with Opus 4.6. I describe what I want to build, and the AI pulls context from my GitHub repo to see where the codebase is. We iterate until I have a solid plan with clear steps.
**Phase 2: Execute in the terminal**
I switch to Claude Code or OpenCode with the plan in hand. The coding agent doesn't spend messages figuring out what to do. It just implements. The plan is vetted, the approach is clear, and the edge cases are covered.
**Phase 3: Iterate**
If I hit a snag, I go back to Notion and plan again. Notion AI has no usage cap, so I can think a problem through properly without watching a meter tick down.

```mermaid
flowchart LR
  GH[GitHub repo] -- MCP --> N["Plan in Notion (Opus 4.6)"]
  N --> T[Structured to-do list]
  T --> C["Execute in Claude Code / OpenCode"]
  C -- snag --> N
  C --> S[Ship]
```

This keeps my Claude Code usage focused. I'm not spending expensive coding agent messages on work that doesn't need file access or command execution.
## What I'd tell you to try
If you use AI coding agents and keep hitting usage limits, try these:
- **Separate planning from execution.** Use an unlimited AI chat for the thinking and save your coding agent for implementation.
- **Use the strongest reasoning model for planning.** Claude Opus 4.6 is good at breaking down complex problems and structuring plans. Put it where reasoning matters most.
- **Connect your tools with MCP.** It gives your planning AI real codebase context, which makes the plans much more useful.
- **Structure your output.** Have the AI write to-do lists and implementation steps, not just prose. The handoff to your coding agent gets a lot smoother.
- **Iterate freely on the plan.** Good plans take several rounds. With an unlimited chat you never have to cut that short.
AI dev tools change every month. The biggest change in my workflow came from neither a new coding agent nor a faster model. I put each tool where it belongs: Notion for thinking, coding agents for building.
## References
1. Anthropic, "Introducing Claude Opus 4.6," February 2026. [https://www.anthropic.com/news/claude-opus-4-6](https://www.anthropic.com/news/claude-opus-4-6)
2. Anthropic, "Introducing the Model Context Protocol," November 2024. [https://www.anthropic.com/news/model-context-protocol](https://www.anthropic.com/news/model-context-protocol)
3. Model Context Protocol, "What is MCP?" [https://modelcontextprotocol.io](https://modelcontextprotocol.io)
4. Notion, "Claude Opus 4.6, now in Notion," February 9, 2026. [https://www.notion.com/releases/2026-02-09](https://www.notion.com/releases/2026-02-09)
5. Claude Code Documentation, "Claude Code overview." [https://code.claude.com/docs/en/overview](https://code.claude.com/docs/en/overview)
6. OpenCode, "The open source AI coding agent." [https://opencode.ai](https://opencode.ai)
