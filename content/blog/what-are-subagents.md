---
title: "What are subagents?"
date: "2026-04-06T16:48:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

If you've used an AI coding tool in the last year, you've probably noticed a change. The AI doesn't just answer your prompt anymore. It delegates. It splits your request into pieces, hands them to smaller, focused workers and puts the results together. Those workers are subagents, and they're changing how AI systems get built.
## From one agent to many
For most of AI's recent history the model was simple: one user, one model, one conversation. You typed a prompt, the model replied, and everything lived in one context window. Fine for short tasks. It fell apart fast on complex work.
Intelligence wasn't the problem. The models were capable enough. The problem was *architecture*. One agent trying to research a codebase, plan a refactor, write the code and run the tests would chew through its context window, lose track of what it found earlier and start making mistakes. Every task polluted the same memory. Developers called this "context rot": irrelevant detail piling up until the model's performance slowly degrades.
The fix is the one humans worked out thousands of years ago: divide the work.
## What is a subagent?
A subagent is a specialised AI instance that a main agent spawns to handle one task. It runs in its own isolated context window with its own system prompt, its own tools and its own permissions. When it's done, it hands a summary back to the parent and disappears.
It's like a manager delegating to a team. The manager holds the big picture. Each person takes one piece, works on it alone and reports back. The manager never needs every detail, just the conclusions.
You'll hear it called orchestrator-worker, lead-subagent or hierarchical delegation. Same idea every time: one agent plans and coordinates, many agents execute in parallel.

```mermaid
flowchart TD
  U["User request"] --> L["Main agent: plans and delegates"]
  L --> S1["Subagent A: own context"]
  L --> S2["Subagent B: own context"]
  L --> S3["Subagent C: own context"]
  S1 -->|summary| L
  S2 -->|summary| L
  S3 -->|summary| L
  L --> R["Final answer"]
```

## How Claude Code pioneered the pattern
Claude Code was one of the first mainstream AI tools to ship subagents as a core feature. It started with a few built-in ones, each for a common workflow:
- **Explore**: A fast, read-only agent for searching and analysing codebases. It uses a cheaper, faster model (Haiku) and has no write access, so exploration stays light and contained.
- **Plan**: A research agent that gathers context before presenting a plan. It reads code and docs but never changes anything.
- **General-purpose**: A capable agent for complex, multi-step tasks that need both reading and writing. It inherits the main conversation's full tool set.
These solved an immediate problem. When you asked Claude Code to explore a big codebase, the exploration output stopped clogging your main conversation. Explore did the work in its own context, summarised what it found and returned only the relevant bits.
The bigger step was *custom* subagents. Anthropic let developers define their own, each with a name, a description, a system prompt, a list of allowed tools and even a preferred model. You could make a code reviewer with read-only access, a debugger that can edit files, or a database analyst limited to SELECT queries. Each one is just a Markdown file in your project.
Claude reads each subagent's description to decide when to delegate. Ask it to review code and it picks the subagent that fits and hands the job over. No manual routing.
## The power of parallel execution
The biggest change subagents bring is parallelism. A single agent works one step at a time: one search, one file read, one analysis. Subagents run at the same time, each chasing a different lead.
Anthropic showed this at scale with its multi-agent Research system. When a user sends a complex query, a lead agent analyses it, picks a strategy and spawns several subagents to explore different angles at once. Each one searches, evaluates and filters on its own, then returns its findings. The lead agent pulls it all into one answer.
The gains are big. Anthropic's internal evaluations found a multi-agent system with Claude Opus 4 as lead and Claude Sonnet 4 subagents beat a single-agent Claude Opus 4 by 90.2% on its research benchmarks. On breadth-first tasks, like finding every board member of every Information Technology company in the S&P 500, the multi-agent system succeeded where the single agent failed completely.
The numbers underneath are telling. In Anthropic's analysis of the BrowseComp evaluation, three factors explained 95% of performance variance. Token usage alone explained 80%, with tool calls and model choice covering the rest. Multi-agent systems are basically a way to spend more tokens on a problem, and to spend them *well*, by spreading them across focused workers running in parallel.
## Context isolation
Parallelism gets the attention, but context isolation may matter more.
Every subagent starts with a clean context window. It gets its task description and system prompt, not the parent conversation's full history. So each one works with maximum focus and minimum noise.
When it finishes, only the summary goes back to the parent. The verbose logs, the dead-end searches, the intermediate reasoning all stay inside the subagent. The parent's context stays clean and strategic.
This pays off most on tasks with huge output. Running a test suite, processing log files or auditing a codebase can produce thousands of lines. Without subagents, all of it eats the main agent's context. With them, the parent just sees "12 tests failed, here are the details for the 3 most critical ones."
## From subagents to agent teams
The next step after subagents is agent teams, where several agents work in parallel and also coordinate across separate sessions.
The progression:
1. **Single agent**: One model, one conversation, one context window. Simple but limited.
2. **Custom agents**: Users define specialised agents with focused prompts and tool access. Better, but still sequential.
3. **Subagents**: The main agent spawns child agents that work in their own context windows. Parallel execution, context isolation and automatic delegation.
4. **Agent teams**: Several agents coordinate across independent sessions, sharing information through external systems like task boards and message passing.
Each step lets the system take on bigger, messier work. A single agent can write a function. A subagent system can refactor a module. An agent team can build a feature across several services.
## Practical tips
If you're building with subagents, early users have learned a few things.
**Keep subagents focused.** Each one should be great at one thing. A code reviewer that also deploys to production does neither well.
**Write clear descriptions.** The orchestrator uses them to decide when to delegate. Vague descriptions send work to the wrong agent or nowhere at all.
**Limit tool access.** A read-only reviewer shouldn't have write permissions. Restricting tools is a safety measure and it also keeps the subagent on task.
**Match effort to complexity.** Not every query needs five subagents. Simple fact-finding might need one agent and a few tool calls. Complex research might need ten agents with clearly split responsibilities.
**Start broad, then narrow.** Subagents tend to default to overly specific searches. Telling them to start broad and then drill down gets better results.
**Expect higher token costs.** Multi-agent systems burn far more tokens than single-agent ones. Anthropic reports agents use about 4x more tokens than chat, and multi-agent systems about 15x more. The task has to be worth it.
## Where this is heading
Subagents change how AI systems are put together. The single-agent setup, one model doing everything in one context window, is giving way to hierarchical, parallel designs that look a lot like how human organisations work.
As models improve and token costs keep falling, orchestration will get smarter. Agents that spawn the right number of subagents for the job. Subagents that pick up previous work instead of starting from scratch. Teams of agents coordinating asynchronously on long-running projects.## References
1. Anthropic, "Create custom subagents," Claude Code Documentation, [https://code.claude.com/docs/en/sub-agents](https://code.claude.com/docs/en/sub-agents)
2. Anthropic, "How we built our multi-agent research system," Anthropic Engineering Blog, June 13, 2025, [https://www.anthropic.com/engineering/multi-agent-research-system](https://www.anthropic.com/engineering/multi-agent-research-system)
3. Gigi Sayfan, "Claude Code Deep Dive - Subagents in Action," Medium, February 9, 2026, [https://medium.com/@the.gigi/claude-code-deep-dive-subagents-in-action-703cd8745769](https://medium.com/@the.gigi/claude-code-deep-dive-subagents-in-action-703cd8745769)
4. Jiten Oswal, "The Architecture of Scale: A Deep Dive into Anthropic's Sub-Agents," Medium, February 2026, [https://medium.com/@jiten.p.oswal/the-architecture-of-scale-a-deep-dive-into-anthropics-sub-agents-6c4faae1abda](https://medium.com/@jiten.p.oswal/the-architecture-of-scale-a-deep-dive-into-anthropics-sub-agents-6c4faae1abda)
5. IBM, "The Evolution of AI Agents," [https://www.ibm.com/think/topics/evolution-of-ai-agents](https://www.ibm.com/think/topics/evolution-of-ai-agents)
6. Spring AI, "Agentic Patterns (Part 4): Subagent Orchestration," January 27, 2026, [https://spring.io/blog/2026/01/27/spring-ai-agentic-patterns-4-task-subagents](https://spring.io/blog/2026/01/27/spring-ai-agentic-patterns-4-task-subagents)
7. VoltAgent, "Awesome Claude Code Subagents," GitHub, [https://github.com/VoltAgent/awesome-claude-code-subagents](https://github.com/VoltAgent/awesome-claude-code-subagents)
