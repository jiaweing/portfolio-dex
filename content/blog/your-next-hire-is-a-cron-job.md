---
title: "Your next hire is a cron job"
date: "2026-03-16"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Everyone's talking about autonomous agents like they're the next great hire, a brilliant generalist who can handle anything you throw at them. In practice, the most useful AI agents I've encountered aren't autonomous at all. They're glorified cron jobs with LLM brains, and that's why they work.
The cron job, the oldest trick in computing, is having a quiet renaissance as the backbone of practical agent deployments. It's not exciting, but it's reliable, and most agent hype ignores reliability.
## "Autonomous" agents are cron jobs
We describe AI agents like they're sentient coworkers. They "reason." They "plan." They "decide." But strip away the marketing language and look at what ships in production: a scheduled task that runs at a predictable time, does one well-defined thing, and produces a structured output for a human to review.
That's a cron job with an LLM doing the heavy lifting instead of a bash script.
The gap between what we imagine agents doing and what they reliably do is enormous. The autonomous agent that manages your entire workflow, context-switches between tasks, and makes judgment calls on its own? That's a demo. The agent that runs every morning at 7:30 AM, drafts your blog post outline, and drops it in a database for you to edit? That's production.
## One agent, one job
The pattern that works is almost comically simple: one agent, one job, one schedule.
A blog ideation agent that researches trending topics every Monday. An expense tracker that categorizes receipts at the end of each day. A social post scheduler that drafts content every morning. Each of these is a cron job with taste, a narrow specialist that does its one thing well enough that you trust it to run unattended.
I run eight Notion agents, each with a tightly scoped job. It's cron + LLM + structured output, with no complex orchestration graphs or multi-agent debate frameworks. Just a fleet of reliable little workers on a timer.

```mermaid
flowchart LR
  A["Cron schedule"] --> B["Agent with one job"]
  B --> C["Structured output"]
  C --> D["Human reviews and decides"]
```
The gains compound. Eight simple agents running daily produce more useful output than one "general assistant" that you have to babysit through every task. The value comes from consistency, not any single run.
## Why reliability beats autonomy
There's a seductive idea in the agent world that more autonomy equals more value. If the agent can make more decisions on its own, it saves you more time. In theory, sure. In practice, autonomy introduces failure modes that scheduled agents don't have.
A reactive agent waits for input. If it gets confused, a human can provide more context in real time. A scheduled agent runs alone. If it drifts, there's no one to correct it mid-run. As one developer documented, the failure modes for scheduled agents are specific and predictable: identity drift, where the agent gradually stops acting like itself; task scope creep, where minor decisions compound into major direction changes; and silent errors, where nothing crashes but the agent confidently does the wrong thing.
All of these are solvable with good design. A narrowly scoped cron agent also has far fewer surfaces for these failures than an autonomous generalist. When your agent does exactly one thing, drift has nowhere to go.
The hiring analogy holds up well here. You'd rather hire a reliable specialist who shows up at the same time every day and does their job consistently than a brilliant generalist who shows up randomly and might or might not help. Same for agents.
## The human-in-the-loop sweet spot
The pattern that ships is neither fully autonomous nor fully manual: the agent generates, the human curates.
Your AI agent drafts the blog post, but you decide whether to publish it. The expense tracker categorizes the receipt, but you approve the final report. The social scheduler writes the tweet, but you hit send. That's the design working as intended, not a limitation of the technology.
Human-in-the-loop systems are built to pause at critical moments, when confidence is low, when risks are high, or when things are ambiguous. The cron pattern fits this perfectly. The agent runs on its schedule, produces its output, and then waits. There's a natural checkpoint built into the rhythm. You review the output at your convenience, make adjustments, and move on.
This is also why cron agents build trust faster than autonomous ones. You see their output every day. You develop an intuition for when they're on track and when they need adjustment. Over time, you might give them more autonomy, but you earn that confidence through consistent, observable results.
## Your first agent
If you're building your first AI agent, resist the urge to build an autonomous anything. Build a cron job that does one useful thing:
- **Write a draft.** A daily or weekly agent that researches a topic and produces a first draft for you to edit.
- **Send a summary.** A morning agent that pulls together updates from your tools and delivers a digest.
- **File a ticket.** An agent that monitors a channel or inbox and creates structured tasks from unstructured messages.
- **Generate a report.** A weekly agent that queries your data and produces a formatted summary.
Start with the simplest version that delivers value. Don't add multi-step reasoning chains, tool orchestration, or memory systems until you've proven the basic loop works. The goal is to get something running that you trust enough to leave alone.
Then iterate. Expand the scope slightly. Add a second agent. Let them work in parallel on different jobs. Before you know it, you have a small fleet of specialists, each doing their part, each running on a schedule, each earning your trust one run at a time.
## The future is boring
The cron job wasn't exciting in 1975, and it's not exciting now. But it solved a basic problem: how do you get a computer to reliably do something without a human standing over it?
AI agents face the same problem, and the answer, for now, is the same. Put them on a schedule. Give them a narrow job. Let them prove themselves through consistency. The orchestration underneath matters: the LLM reasoning, the structured output, the tool integrations. But the pattern you see is simple. It's a cron job, and that's why it works.
Complex agent architectures have their place. Multi-agent systems, planning loops, and dynamic orchestration will matter for complex tasks. But for the vast majority of useful agent work today, simple patterns should come first. Build the cron job. Ship it. Then decide if you need something fancier.
Your next hire doesn't need to be brilliant. It needs to show up every day and do its job. That's a cron job, and right now it's the most underrated pattern in AI.
## References
1. Ryan Cwynar, "The Cron Layer: How I Taught My AI Agent to Work Autonomously 24/7," DEV Community, [https://dev.to/ryancwynar/the-cron-layer-how-i-taught-my-ai-agent-to-work-autonomously-247-3oog](https://dev.to/ryancwynar/the-cron-layer-how-i-taught-my-ai-agent-to-work-autonomously-247-3oog)
2. Patrick, "The Cron Agent Pattern: How to Run AI Agents on a Schedule Without Them Going Off the Rails," DEV Community, [https://dev.to/askpatrick/the-cron-agent-pattern-how-to-run-ai-agents-on-a-schedule-without-them-going-off-the-rails-4gma](https://dev.to/askpatrick/the-cron-agent-pattern-how-to-run-ai-agents-on-a-schedule-without-them-going-off-the-rails-4gma)
3. "AI Agents ... is just a cron from kubernetes?" Reddit r/AI_Agents discussion, [https://www.reddit.com/r/AI_Agents/comments/1is25gz/ai_agents_is_just_a_cron_from_kubernetes/](https://www.reddit.com/r/AI_Agents/comments/1is25gz/ai_agents_is_just_a_cron_from_kubernetes/)
4. Martin Fowler, "Humans and Agents in Software Engineering Loops," [https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html](https://martinfowler.com/articles/exploring-gen-ai/humans-and-agents.html)
5. Tahir, "Human-in-the-Loop Agentic Systems Explained," Medium, [https://medium.com/@tahirbalarabe2/human-in-the-loop-agentic-systems-explained-db9805dbaa86](https://medium.com/@tahirbalarabe2/human-in-the-loop-agentic-systems-explained-db9805dbaa86)
6. Maddy Osman, "Human in the loop automation: Build AI workflows that keep humans in control," n8n Blog, 2026, [https://blog.n8n.io/human-in-the-loop-automation/](https://blog.n8n.io/human-in-the-loop-automation/)
7. Louis-François Bouchard, "Autonomous AI Agents: When Reliability Beats Autonomy," LinkedIn, 2026, [https://www.linkedin.com/posts/whats-ai_last-week-i-gave-a-talk-on-the-rise-of-autonomous-activity-7416539528074682370-Iiho](https://www.linkedin.com/posts/whats-ai_last-week-i-gave-a-talk-on-the-rise-of-autonomous-activity-7416539528074682370-Iiho)
