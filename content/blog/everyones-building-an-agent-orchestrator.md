---
title: "Everyone’s building an agent orchestrator"
date: "2026-04-21T14:32:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Agents","LLMs","OpenAI","Anthropic","Claude","IDE","DevTools","CLI","Web","SaaS"]
---

Every other post on tech Twitter lately is someone launching their own agent orchestrator. Conductor, Superset, Vibe Kanban, Composio's Agent Orchestrator, Intent, Capy, and that's just the ones with GitHub repos. Open any dev community and you'll find dozens more being built in the open, each promising to let you run 10, 50, or 100 coding agents in parallel.
We've seen this exact movie before, multiple times.
## The cycle
Around 2022 and 2023, the hot thing was forking VS Code. Cursor, Windsurf, Antigravity, Kiro, Qoder, Trae, and more. Everyone looked at Microsoft's open-source editor and thought, "I can make this better by adding AI." Visual Studio Magazine counted at least seven somewhat successful AI-driven VS Code forks, plus over twelve Copilot-like extensions on top. The reasoning was always the same: the existing tool is close but not quite right, so let me build my own version with my twist on it.
Then in 2024 and 2025, the trend shifted to browsers. Arc showed everyone what a rethought browser UX could look like, and suddenly we had Dia (from the Arc team themselves, who abandoned Arc to build it), Helium, Zen, OpenAI's Atlas, Perplexity's Comet, and Strawberry Browser. Chrome forks, Chromium forks, forks of forks. Each one promised an AI-native browsing experience.
Then came the meeting note taker explosion. Otter, Fireflies, Granola, Avoma, Fathom, tl;dv, and at least twenty-five others if you believe the reviewers who actually tested them all. One Reddit user created an entire subreddit just to help people sort through the chaos. Does the world really need its fiftieth AI meeting note taker?
Now it's agent orchestrators.
## What an agent orchestrator does
Modern coding agents like Claude Code, OpenAI's Codex, and others work best when given a focused task. But developers want to run multiple agents at once, each tackling a different feature, bug fix, or refactor. An orchestrator manages this: it spins up isolated environments (usually git worktrees), assigns tasks to agents, and gives you a dashboard to review their output.
Conductor by Melty Labs was one of the earlier entrants, a Mac app that runs Claude Code and Codex agents in parallel with a visual dashboard and diff-first review UI. Vibe Kanban, originally from Bloop AI, took the Kanban board metaphor literally, treating agents like cards moving through To Do, In Progress, Review, and Done columns. It has over 25,000 GitHub stars and was one of the first tools I used in this space. Superset positions itself as "the code editor for the AI agents era," aiming to manage 100 parallel agents by the end of 2026.
Then there's Cursor 2.0, which added multi-agent orchestration directly into the editor. Composio open-sourced their own Agent Orchestrator. Augment Code launched Intent with spec-driven orchestration. The list keeps growing.
## Why everyone builds the same thing
These cycles happen for a few reasons, and stupidity isn't one of them.
**The tool is almost right.** VS Code was a great editor but lacked native AI. Chrome was a great browser but didn't understand your context. Meeting apps recorded audio but didn't summarize well. Agent CLIs are powerful but hard to parallelize. When a popular tool is 80% there, dozens of people simultaneously see the remaining 20% as their opportunity.
**The switching cost is low.** Forking VS Code is relatively straightforward because Microsoft open-sourced it. Wrapping a CLI agent in a dashboard is a weekend project for a motivated developer. When the barrier to entry is low, you get a flood of entrants.
**The demo is compelling.** Running five agents in parallel and watching them all produce pull requests looks incredible in a screen recording. It's the kind of thing that gets thousands of likes on Twitter. Most of these tools live in the gap between "looks amazing in a demo" and "works reliably in production."
**Everyone thinks their workflow is unique.** One developer wants a Kanban view. Another wants a terminal-first experience. Someone else wants cloud VMs instead of local worktrees. These preferences feel like big differences, but they're UI choices on top of the same capability.
## What actually runs in production
A Reddit post titled "25+ agents built. Here's the uncomfortable truth nobody wants to post about" observed that the agents that actually run in production and generate revenue are "almost offensively simple." Single-agent setups. No orchestration. No supervisor agents holding team meetings.
The author listed their money-making agents: an email-to-CRM updater (\$200/month, never breaks), a resume parser (\$50/month per seat), an FAQ support agent pulling from a knowledge base. Zero agent-to-agent communication. Zero memory pipelines.
This tracks with what Deloitte found in their 2026 predictions report: more than 40% of agentic AI projects could be cancelled by 2027 due to unanticipated cost, complexity of or unexpected risks. The gap between "I can run ten agents in parallel" and "running ten agents in parallel actually helps me ship better software" is wide.
Superset's own cofounder acknowledged that agent compute isn't the bottleneck. "Agent compute is already cheap enough, you can run hundreds of agents a month all for less than the cost of one engineer." The bottleneck is human review. Every agent needs someone to check its code, give feedback, and decide what to work on next. You can scale the agents. The humans don't scale.
## What matters
Addy Osmani's breakdown of the "code agent orchestra" is more grounded. He describes three tiers: in-process subagents for interactive work, local multi-agent tools for parallel sprints, and cloud async agents for draining the backlog overnight. Most serious workflows use tools from multiple tiers, not one orchestrator to rule them all.
The value is in what orchestration enables, not the layer itself: better task decomposition, isolation so agents don't step on each other, and a review workflow that helps humans stay in control. These are solved problems in software engineering. We've had CI/CD pipelines, git branching strategies, and code review tools for years. Agent orchestrators are essentially rebuilding that infrastructure with an AI-shaped hole in the middle.
The winners probably won't be standalone orchestrators. They'll be the tools that include orchestration as a feature. Cursor already did this. GitHub's Copilot is heading there. Orchestration will get absorbed into the tools developers already use instead of living in a separate app.
## The expense tracker of 2026
Every generation of developers has its "hello world" project that everyone builds. For a while it was to-do list apps. Then expense trackers. Then habit trackers. Then meeting note takers. Agent orchestrators are the 2026 version.
That's not all bad. Building these tools teaches you about git worktrees, process isolation, real-time dashboards, and the actual mechanics of working with LLM APIs. The learning is real even if the market doesn't need another entrant.
If you're thinking about building yet another agent orchestrator, the Deloitte report estimates the autonomous AI agent market could reach \$8.5 billion by 2026. That number covers the entire ecosystem, not just orchestration. The orchestrator is the thinnest part of the stack. The hard problems are reliable agent behavior, cost management, security, and integrating with messy real-world codebases.
Next year it'll be something else. Maybe everyone will be building their own MCP server marketplace, or their own AI code review tool, or their own agent memory system. The pattern is always the same: a new capability emerges, the existing tools don't quite support it yet, and a hundred developers race to fill the gap before the incumbents catch up.
Most of them won't make it.
## References
1. Addy Osmani, "The Code Agent Orchestra, what makes multi-agent coding work" [https://addyosmani.com/blog/code-agent-orchestra/](https://addyosmani.com/blog/code-agent-orchestra/)
2. Deloitte, "Unlocking exponential value with AI agent orchestration" [https://www.deloitte.com/us/en/insights/industry/technology/technology-media-and-telecom-predictions/2026/ai-agent-orchestration.html](https://www.deloitte.com/us/en/insights/industry/technology/technology-media-and-telecom-predictions/2026/ai-agent-orchestration.html)
3. Conductor Docs, "Run a team of coding agents" [https://docs.conductor.build/](https://docs.conductor.build/)
4. Superset, "Our plan for running 100 Parallel Coding Agents" [https://superset.sh/blog/roadmap-to-100-agents](https://superset.sh/blog/roadmap-to-100-agents)
5. Vibe Kanban GitHub repository [https://github.com/BloopAI/vibe-kanban](https://github.com/BloopAI/vibe-kanban)
6. Visual Studio Magazine, "What a Difference a VS Code Fork Makes" [https://visualstudiomagazine.com/articles/2026/01/26/what-a-difference-a-vs-code-fork-makes-antigravity-cursor-and-windsurf-compared.aspx](https://visualstudiomagazine.com/articles/2026/01/26/what-a-difference-a-vs-code-fork-makes-antigravity-cursor-and-windsurf-compared.aspx)
7. Cursor Blog, "Introducing Cursor 2.0 and Composer" [https://cursor.com/blog/2-0](https://cursor.com/blog/2-0)
8. Addy Osmani, "The future of agentic coding: conductors to orchestrators" [https://addyosmani.com/blog/future-agentic-coding/](https://addyosmani.com/blog/future-agentic-coding/)
