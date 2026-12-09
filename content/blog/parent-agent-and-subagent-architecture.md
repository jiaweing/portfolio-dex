---
title: "Parent agent and subagent architecture"
date: "2026-04-15T12:26:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Agents","LLMs","Prompt Engineering","Hallucinations","OpenAI","Anthropic","Google","Microsoft","Models"]
---

Most AI agent setups start the same way. One agent, one conversation history, a growing list of tools. It works at first. Then the system prompt balloons, the context window fills with irrelevant tool responses, and the agent forgets its own instructions halfway through a task.
That's the single-agent ceiling, and you hit it sooner than you'd think. A bigger context window or a smarter model won't fix it. Architecture will: split the monolithic agent into a parent that coordinates and subagents that execute.
## The single-agent problem
Tools like OpenClaw made autonomous agents accessible to everyone. You message your agent, it works out what to do, calls tools, and gives you results. But as you add capabilities, things start breaking.
A single agent on one conversation history piles up everything: the system prompt, every tool description, all prior messages, and every tool response. A 300-message conversation with a dozen tools can easily eat 40,000 to 60,000 tokens of context before the agent even looks at your latest request. Anthropic's engineering team confirms this context bloat is one of the main ways long-running agents fail.
The symptoms are predictable. The agent "forgets" system prompt instructions because they've been pushed too far back. It calls the wrong tools because it's buried in tool descriptions. It hallucinates details from earlier in the conversation that no longer matter. And debugging is nearly impossible because the history is one undifferentiated wall of text.
One developer, after rebuilding their OpenClaw setup, said a single change to threaded, isolated conversations "fixed 80% of my frustrations overnight."
## What parent-subagent architecture looks like
The idea comes from how organizations actually work. A general contractor doesn't personally do the electrical, plumbing, and framing. They split the project into domains, hand each to a specialist, and coordinate the results.
In a parent-subagent architecture:
- The **parent agent** (also called the orchestrator) receives the user's request, breaks it into subtasks, and decides which subagent handles each one
- Each **subagent** is a fully independent agent with its own conversation session, its own system prompt, and only the tools it needs for its task
- Subagents run their tasks in isolation and return condensed results to the parent
- The parent combines the results and responds to the user
```mermaid
flowchart TD
    U["User request"] --> P["Parent agent"]
    P -- "task" --> R["Research subagent"]
    P -- "task" --> C["Code subagent"]
    P -- "task" --> D["Data subagent"]
    R -- "summary" --> P
    C -- "summary" --> P
    D -- "summary" --> P
    P --> A["Response to user"]
```
LangChain calls this the "subagents pattern" in their multi-agent architecture guide: a supervisor agent coordinates specialized subagents by calling them as tools. The main agent keeps the conversation context while subagents stay stateless, which gives strong context isolation.
## Why isolation is the real feature
Parallelism and specialization are nice. The biggest win is **context isolation**.
When a subagent runs, it gets a clean context window. No leftover conversation from three tasks ago. No tool descriptions it doesn't need. No accumulated noise. It gets its system prompt, the specific task from the parent, and its own tools. That's it.
Anthropic's engineering team says it directly: "Rather than one agent attempting to maintain state across an entire project, specialized sub-agents can handle focused tasks with clean context windows. The main agent coordinates with a high-level plan while subagents perform deep technical work. Each subagent might explore extensively, using tens of thousands of tokens or more, but returns only a condensed, distilled summary of its work, often 1,000 to 2,000 tokens."
That compression does a lot of work. The parent never sees raw tool responses, false starts, or the subagents' intermediate reasoning. It only sees the final answer, so its context stays lean and focused on coordination.
One analysis of hierarchical orchestration puts it this way: "No single agent needs to hold the full context of the entire system. The top-level agent holds the high-level objective and summary results from each branch. Workers hold only their specific subtask input and tools. This allows hierarchical systems to tackle problems that would overflow any single agent's context window."
## Keeping the parent agent lean
A bloated parent defeats the purpose. The parent should know how to break down tasks and which subagent to call for what. It should not hold domain knowledge, tool implementations, or detailed instructions for every possible task.
In practice:
- **Minimal tools on the parent.** Its tools are its subagents. It doesn't need direct access to databases, APIs, or file systems unless it's doing coordination-level work.
- **Short system prompt.** The parent's instructions describe what each subagent does and when to use it. Domain expertise lives in the subagent prompts.
- **No raw data in the parent's context.** Subagents process and summarize. The parent works with summaries.
OpenClaw's multi-agent documentation follows this pattern. The orchestrator's config needs to know where each subagent workspace lives, what task to give each one, and how to handle results. Everything else is the subagent's problem.
The wider community has seen the same thing with prompt maintenance. One engineering team watched their single agent's system prompt grow from 100 lines to a 9,000-token monster with persona definitions, every tool description, domain knowledge, output formatting rules, and edge cases. Splitting into a multi-agent team with focused prompts made the system maintainable again.
## Practical patterns for subagent design
A few patterns work well:
**Give each subagent exactly the tools it needs.** A research subagent gets web search. A code subagent gets file access and a terminal. A data subagent gets database queries. No subagent gets everything. Less confusion, and the model stops reaching for the wrong tool.
**Use cheaper models for routine subagents.** Not every subagent needs your best model. Validation, formatting, and simple lookups can run on smaller, faster models. That's a real cost lever when you spawn several subagents per request.
**Define clear input/output contracts.** The parent sends a specific task description. The subagent returns a structured result. That boundary makes the system composable: you can swap a subagent's implementation without touching the parent.
**Set depth limits.** Subagents can spawn their own subagents, but unbounded recursion means runaway costs and latency. Most production systems cap delegation at two or three levels.
**Handle failures at the parent level.** If a subagent fails or times out, the parent needs a plan: retry, fall back to another subagent, or report the failure. Don't let subagent errors quietly corrupt the parent's reasoning.
## When to use this pattern
It's not always the right call. For simple, single-domain tasks, one agent with a few tools is fine. Spawning and coordinating subagents only pays off when:
- Your agent handles **multiple distinct domains** (research, code, data analysis, communication)
- Tasks involve **deep tool usage** that produces large intermediate outputs
- You need **parallel execution** of independent subtasks
- Your single agent keeps hitting its context limit
- You want **different models** for different kinds of work
- Debugging hurts because everything happens in one conversation thread
LangChain sums it up: the subagents pattern is best for "applications with multiple distinct domains where you need centralized workflow control and subagents don't need to converse directly with users."
## The tradeoffs
You're trading simplicity for capability.
**Latency goes up.** Every subagent call adds at least one LLM round-trip. Chain several subagents in sequence and wall-clock time grows a lot.
**Costs multiply.** One user request might trigger three subagents, each making four tool calls. That's twelve LLM calls for one request. You need token budgets and depth limits to keep costs predictable.
**Coordination is hard.** The parent has to break tasks down correctly, which is its own reasoning problem. Bad decomposition means subagents doing redundant work or missing context that only another subagent has.
**Debugging spans multiple sessions.** Instead of one conversation, you now have a parent session and several subagent sessions. Good logging and tracing stop being optional.
For complex systems, these costs are still better than the alternative: a single agent that degrades as it scales.
## Where this is heading
The tooling is moving fast. OpenClaw added deterministic sub-agent spawning and structured inter-agent communication in early 2026. Google's Agent Development Kit has built-in parent-to-child delegation. Amazon Bedrock offers native multi-agent collaboration with automatic task delegation and response aggregation. Microsoft's architecture guidance now treats multi-agent orchestration as a primary pattern, not an advanced one.
Don't build one agent that does everything. Build a team of focused agents that each do one thing well, coordinated by a parent that sees the big picture.
Every effective organization already works this way. AI agents are just catching up.
## References
1. [Effective context engineering for AI agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents), Anthropic
2. [Choosing the right multi-agent architecture](https://blog.langchain.com/choosing-the-right-multi-agent-architecture/), LangChain
3. [AI agent orchestration patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns), Microsoft Azure Architecture Center
4. [Agent orchestration patterns: swarm vs mesh vs hierarchical](https://gurusup.com/blog/agent-orchestration-patterns), GuruSup
5. [Hierarchical AI agent architecture: how parent agents are redefining AI collaboration](https://medium.com/@angadi.saa/hierarchical-ai-agent-architecture-how-parent-agents-are-redefining-ai-collaboration-4b293baf4662), Shankar Angadi
6. [OpenClaw sub-agents documentation](https://docs.openclaw.ai/tools/subagents), OpenClaw
7. [OpenClaw multi-agent: subagents, agent teams and orchestration](https://www.meta-intelligence.tech/en/insight-openclaw-multi-agent), Meta Intelligence
8. [Multi-agent systems: coordinating AI agents for complex tasks](https://tutorialq.medium.com/multi-agent-systems-coordinating-ai-agents-for-complex-tasks-1743fe7855ba), Mahi Mullapudi
9. [What is AI agent orchestration?](https://www.ibm.com/think/topics/ai-agent-orchestration), IBM
10. [Guidance for multi-agent orchestration on AWS](https://aws.amazon.com/solutions/guidance/multi-agent-orchestration-on-aws/), Amazon Web Services
