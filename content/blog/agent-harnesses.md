---
title: "Agent harnesses"
date: "2026-04-10T12:08:00.000+08:00"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Look at the Terminal Bench 2.0 leaderboard if you want to know where agent performance comes from. ForgeCode running Claude Opus 4.6 is ranked #2 at 81.8%. Claude Code, Anthropic's own terminal agent, running Claude Opus 4.5, is ranked #49 at 52.1%. Same model family. Nearly 30 points apart.
The model didn't make that gap. The harness did.
## What is an agent harness?
A harness is everything wrapped around a language model that makes it work as an agent. The loop that decides when to call the model again. The tools it can use. The logic for what goes into the context window and when. What happens when something fails. How memory and state carry between steps.
Martin Fowler's version: Agent = Model + Harness. The model reads input and writes output. The harness is the whole system that turns that into useful work.
Claude Code is a harness. Cursor's agent mode is a harness. ForgeCode is a harness. Each wraps models in a different architecture, with its own context management, tool interfaces and recovery logic. Keep the model, swap the harness, and you get completely different results.
## The Terminal Bench evidence
Terminal Bench is a benchmark suite from Stanford and Laude that tests AI agents in real terminal environments. Tasks range from compiling code to training models and setting up servers. It checks what matters in practice. Can the agent find its way around an unfamiliar codebase, break a problem down, call tools correctly, and finish inside time and context limits?
The leaderboard:
- **ForgeCode + GPT-5.4**: 81.8% (Rank #1)
- **ForgeCode + Claude Opus 4.6**: 81.8% (Rank #2)
- **TongAgents + Gemini 3.1 Pro**: 80.2% (Rank #3)
- **Claude Code + Claude Opus 4.5**: 52.1% (Rank #49)
- **OpenHands + Claude Opus 4.5**: 51.9% (Rank #50)

```mermaid
xychart-beta
    title "Terminal Bench 2.0 accuracy (%)"
    x-axis ["ForgeCode + GPT-5.4", "ForgeCode + Opus 4.6", "TongAgents + Gemini 3.1", "Claude Code + Opus 4.5", "OpenHands + Opus 4.5"]
    y-axis "Accuracy" 0 --> 100
    bar [81.8, 81.8, 80.2, 52.1, 51.9]
```

ForgeCode gets almost the same top score with two different models from two different providers. Claude Opus under Claude Code scores 30 points lower than the same model family under ForgeCode. The model matters a lot less than most people think.
Terminal Bench isn't special here. SWE-bench shows the same thing. Six frontier models now score within 0.8 points of each other on SWE-bench Verified when they run through the same scaffolding, while changing only the scaffolding swings the same model by 22+ points.
## Why harnesses matter more than models
Once a model can reliably follow multi-step instructions, use tools correctly and recover from single-step errors, the harness becomes the bottleneck. A few reasons.
### Context is scarce
Context windows are finite. How the harness manages the window decides whether the agent remembers the right things at the right time. A naive harness stuffs everything in and hits the limit fast. A good one indexes the codebase, pulls only what's relevant, and compresses or drops stale information. Anthropic's own research on long-running agents found basic context compaction isn't enough. You need structured artifacts to hand context between sessions, and a way to break work into chunks the agent can finish.
### Error recovery compounds
What happens after a mistake decides a lot. Does the harness notice the failure? Does it give the model useful diagnostics? Can it retry with different context, or does the error cascade into every step after it? ForgeCode's blog series on going from 25% to 81.8% on Terminal Bench found seven distinct failure modes. All seven were harness problems, not model problems. The fixes were better tool-call naming, enforced planning, skill routing and control over the reasoning budget.
### Tool design shapes behaviour
Anthropic's research on writing tools for agents found tool quality directly drives agent performance. How you describe a tool, which parameters you expose, how errors come back in the response. All of it affects whether the model uses the tool correctly. A good harness designs its tools for the LLM, not for a human reading the docs.
## Harness engineering is its own discipline
Harness engineering is becoming a separate job. Prompt engineering (writing better instructions) is part of it. Context engineering (curating what the model sees) is part of it too. Harness engineering covers the whole runtime system that makes an agent effective.
Anthropic has published a lot on this. Their harness for long-running application work uses three agents, a planner, a generator and an evaluator, and it produced full-stack applications over multi-hour autonomous coding sessions. They split builds into chunks the agent can finish, use structured artifacts to hand off context between sessions, and run verification loops that catch failures before they compound.
Martin Fowler frames it as feedforward and feedback controls. Guides (feedforward) steer the agent before it acts. Sensors (feedback) watch what it did and help it self-correct. A custom linter message that includes the fix is a form of positive prompt injection. You need both. Feedback only, and the agent keeps repeating mistakes. Feedforward only, and it follows rules without ever learning whether they worked.
## What to do with this
If you build with agents, stop arguing about which model to use and spend the time on the system around it.
Treat the context window as scarce, not as an infinite buffer. Build verification loops so the agent can catch and fix its own mistakes. Design tools for how LLMs read information, not how humans would use them. Think about state persistence, retries and graceful degradation.
ForgeCode didn't reach #1 with a better model. They built a better harness. Identical accuracy on GPT-5.4 and Claude Opus 4.6 tells you the harness is their real product.
Models keep converging on raw capability, so the harness is where agents will win or lose. It isn't solved and it isn't a commodity layer. The hard engineering is there.
## References

1. [Terminal Bench 2.0 Leaderboard](https://www.tbench.ai/leaderboard/terminal-bench/2.0)
2. [Effective harnesses for long-running agents, Anthropic Engineering](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
3. [Harness design for long-running application development, Anthropic Engineering](https://www.anthropic.com/engineering/harness-design-long-running-apps)
4. [Effective context engineering for AI agents, Anthropic Engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
5. [Benchmarks Don't Matter, Until They Do (Part 1), ForgeCode](https://forgecode.dev/blog/benchmarks-dont-matter/)
6. [Benchmarks Don't Matter, Until They Do (Part 2), ForgeCode](https://forgecode.dev/blog/gpt-5-4-agent-improvements/)
7. [Harness engineering for coding agent users, Martin Fowler](https://martinfowler.com/articles/harness-engineering.html)
8. [The Anatomy of an Agent Harness, Avi Chawla](https://blog.dailydoseofds.com/p/the-anatomy-of-an-agent-harness)
9. [Agent Scaffolding Beats Model Upgrades: 42% to 78% on SWE-Bench, Particula](https://particula.tech/blog/agent-scaffolding-beats-model-upgrades-swe-bench)
10. [Writing effective tools for AI agents, Anthropic Engineering](https://www.anthropic.com/engineering/writing-tools-for-agents)
