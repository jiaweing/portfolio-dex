---
title: "Nobody maintains their agents"
date: "2026-03-14"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

There are hundreds of "I built an AI agent" posts on the internet. Conference talks, Twitter threads, YouTube tutorials, launch day blog posts. Everyone is shipping agents.
Now search for "I maintained an AI agent for six months."
You'll find almost nothing.
The excitement is in the building. The pain comes after, and nobody wants to talk about the after because it's boring, frustrating and unglamorous.
I've been running 8+ Notion agents for months. They handle everything from blog drafting to task filing to recurring reports. I like building them. But most of my time goes to maintaining them, and that maintenance is the cost of agents nobody warns you about.
## The excitement gap
Agents right now feel like the early days of microservices. Everyone loves the architecture, the patterns, the possibilities. Very few people talk about getting paged at 2am because something silently broke three days ago and nobody noticed.
Gartner predicts that 40% of enterprise applications will embed task-specific AI agents by 2026. The industry is scaling fast. The operational maturity to support it is lagging badly. A McKinsey survey found that while organizations are hiring aggressively for AI roles, few have put real money into the MLOps and maintenance infrastructure needed to keep these systems running well.
The gap between demo and production is real, and it's getting wider.
## Agents don't crash, they drift
Agent maintenance differs from normal software maintenance in one big way: agents don't throw errors when they break. They start doing the wrong thing, slightly.
Traditional software fails loudly. You get a 500 error, a stack trace, a crash log. You know something broke and usually where. Agents fail quietly. The output looks plausible. The format is correct. The tone is right. But the substance has drifted. The wrong category got assigned. The summary missed the main point. The research cited an outdated source.
Researchers call this "agent drift," and it shows up three ways. Goal drift is when the agent stops solving the right problem, even though the tools still work and the output still compiles. Reasoning drift is when the logic degrades over time into shallower or circular analysis. Context drift is when noise piling up in the agent's working memory pushes it away from the original intent.
One analysis of agent failures on SWE-bench Pro found that 35.9% of failures were syntactically valid patches that completely missed the actual bug. The agent had the capability. It had lost the target.
I've seen this myself. One of my agents started generating slugs with trailing hyphens. Another began categorizing every post as "Tech" regardless of content. A third quietly stopped including references. None of them threw an error. I only noticed because I happened to read the output closely one day.
## The five maintenance taxes
After months of running agents in production, I keep paying the same five costs.
### 1. Prompt rot
Prompts that worked perfectly three months ago may not work today. Upstream model updates change how instructions get interpreted. A prompt that produced crisp, structured output can start producing long, wandering responses after a model version change. LinkedIn engineer Saikat Chakraborty calls this "prompt entropy," the natural decay of prompt effectiveness over time that needs active monitoring and rebalancing.
### 2. Context window surprises
Long-running agents collect context clutter. Conversation histories grow, reference documents change, the data an agent works on shifts in structure or volume, and the effective context changes in ways you didn't plan for. I've had agents work flawlessly for weeks and then suddenly produce garbage because a database they reference grew past a certain size.
### 3. Tool schema changes
Agents that call APIs or external services are exposed to schema drift. An endpoint changes its response format. A database adds a new required field. A third-party service deprecates a parameter. Production data shows tool calling fails between 3% and 15% of the time in well-engineered systems, and those rates spike whenever upstream dependencies change.
### 4. The nondeterminism tax
Run the exact same prompt twice. Get different results. This is the core debugging nightmare. Traditional debugging assumes reproducibility: reproduce the bug, then fix it. With agents, "ghost debugging" is normal, where the system behaves differently every time you look at it. You can't step through an agent's reasoning the way you step through code.
### 5. Evaluation debt
Most agent builders don't have evals. No automated quality checks, no regression tests, no performance baselines. You find out your agent broke when a human notices bad output, and by then it may have been producing bad output for days or weeks. Research from Galileo found elite teams get 2.2x better reliability than non-elite teams, and evaluation coverage is the main difference. Yet only 15% of AI teams reach what researchers consider "elite" evaluation coverage, a 57-point gap between believing testing matters and actually doing it.
## The "set and forget" myth
The pitch for agents is autonomy: build it once, let it run forever. Autonomy without oversight is neglect.
Every agent I run needs regular attention. Some need prompt rewrites after model updates. Some need tighter instructions after I notice quality drift. Some need retiring because the use case changed or the approach no longer fits. The ones that work best are the ones I actively tend, like a garden, not a machine.
People hate hearing this because it undercuts the promise. If I still have to check on my agents regularly, what am I automating? The execution, not the judgment. The agent does the work and you keep the standards.
## One agent, one job
The most effective maintenance strategy I've found is keeping agents narrow. One agent, one job. No Swiss-army-knife agents running five different workflows.
Narrow agents are easier to monitor because you know exactly what good output looks like. They're easier to debug because there are fewer variables. They're easier to rewrite because the scope is small. And they're easier to retire because replacing a single-purpose agent doesn't break five other workflows.
You'll always be tempted to add "just one more thing" to an existing agent. Don't. Every extra responsibility makes it harder to maintain and harder to evaluate. Maintenance cost doesn't grow linearly with capability. It grows exponentially.
## Why nobody talks about this
Maintenance doesn't demo well. Nobody's going to engage with a tweet that says "I rewrote my agent's prompt for the third time this month because the model update changed how it reads numbered lists." There's no launch day for "my agent still works."
AI discourse rewards novelty. New frameworks, new capabilities, new architectures. The people doing the hard, boring work of keeping agents reliable in production aren't blogging about it, because what would they say? "Today I tweaked a prompt and ran 50 test cases to make sure my agent still categorizes emails correctly." That's not content. It's work.
It's also the work that counts. The gap between a demo agent and a production agent is the six months of maintenance after the build. Until agent maintenance gets treated as a proper engineering discipline, with its own tools, practices and respect, we'll keep building agents that work great on day one and quietly degrade from day two.
The agent tax is mostly human attention, not compute or API fees. It goes to keeping these systems honest, and it's due every week.
## References
1. "AI agents arrived in 2025, here's what happened and the challenges ahead in 2026," The Conversation, 2025. [https://theconversation.com/ai-agents-arrived-in-2025-heres-what-happened-and-the-challenges-ahead-in-2026-272325](https://theconversation.com/ai-agents-arrived-in-2025-heres-what-happened-and-the-challenges-ahead-in-2026-272325)
2. Michael Hannecke, "Why AI Agents Fail in Production: What I've Learned the Hard Way," Medium, 2025. [https://medium.com/@michael.hannecke/why-ai-agents-fail-in-production-what-ive-learned-the-hard-way-05f5df98cbe5](https://medium.com/@michael.hannecke/why-ai-agents-fail-in-production-what-ive-learned-the-hard-way-05f5df98cbe5)
3. Prassanna Ravishankar, "Agent Drift: How Autonomous AI Agents Lose the Plot," [prassanna.io](http://prassanna.io), 2025. [https://prassanna.io/blog/agent-drift/](https://prassanna.io/blog/agent-drift/)
4. Saikat Chakraborty, "Prompt Drift: The Silent Killer of Production AI Systems," LinkedIn, 2025. [https://www.linkedin.com/pulse/prompt-drift-silent-killer-production-ai-systems-saikat-chakraborty-4ir5f](https://www.linkedin.com/pulse/prompt-drift-silent-killer-production-ai-systems-saikat-chakraborty-4ir5f)
5. "The Complete Enterprise Guide to AI Agent Observability," Galileo, 2025. [https://galileo.ai/blog/ai-agent-observability](https://galileo.ai/blog/ai-agent-observability)
6. "The State of AI 2025: Agents, Innovation, and Transformation," McKinsey & Company, 2025. [https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai)
7. "Agentic AI Takes Over, 11 Shocking 2026 Predictions," Forbes, December 2025. [https://www.forbes.com/sites/markminevich/2025/12/31/agentic-ai-takes-over-11-shocking-2026-predictions/](https://www.forbes.com/sites/markminevich/2025/12/31/agentic-ai-takes-over-11-shocking-2026-predictions/)
8. "AI Agent Observability: What to Monitor When Your Agent Goes Live," Chanl, March 2026. [https://chanl.ai/blog/ai-agent-observability-what-to-monitor-production](https://chanl.ai/blog/ai-agent-observability-what-to-monitor-production)
9. "AI Agent Monitoring and Observability: Keeping Production Systems Reliable," AI Agents Plus, March 2026. [https://www.ai-agentsplus.com/blog/ai-agent-monitoring-observability-2026](https://www.ai-agentsplus.com/blog/ai-agent-monitoring-observability-2026)
