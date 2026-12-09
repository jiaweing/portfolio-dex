---
title: "Make specialized agents"
date: "2026-05-02T23:32:00.000+08:00"
lastEdited: "2026-05-01T16:04:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Agents","MCP","Models","Safety","Security","OpenAI","Google","Microsoft","Anthropic","DeepSeek"]
---

There are AI agents everywhere now. Every major framework, from OpenAI's Agents SDK to LangGraph to Google ADK, makes it easy to spin up a general-purpose agent that browses the web, writes code, manages files and holds a conversation. The temptation is obvious: build one smart agent that does everything.
If you've ever managed a team, you know the person who "does a bit of everything" is rarely the one you trust with the critical stuff. Agents are the same. Don't build one all-knowing generalist. Build a team of specialists.
## Why generalists fall short
A general-purpose agent looks great in demos. It answers questions, calls APIs, drafts emails and summarizes documents. In practice it has structural problems that get worse as the system grows.
**Cognitive overload.** The more tools you give one agent, the harder it is for the model to work out which tool to use and when. The context window fills with instructions for dozens of capabilities, and accuracy drops.
**Impossible to secure.** A generalist needs access to everything: database credentials, email, deployment pipeline, CRM. That's a huge attack surface. One prompt injection or misconfigured tool and the blast radius is your whole stack.
**Hard to improve.** When a generalist fails, it's hard to say why. The prompt? Tool selection? Context? With everything tangled together, debugging is guesswork.
Multi-agent research backs this up. Single agents hit clear limits on complex tasks: they struggle to hold context across different domains and are hard to parallelize. Specialized agents fix this with focused expertise, parallel processing and modularity.
## Think of agents like employees
A better mental model is employees. Each agent has a role, a set of tools, a scope of access, and clear limits on what it can and can't do.
A writing agent gets your CMS and style guide. A data agent gets read access to analytics. A deployment agent can push to staging but not production. Each one is good at its job and holds only the credentials that job needs.
This maps straight onto how modern frameworks handle tool access. Protocols like MCP (Model Context Protocol) let you define exactly which tools and data sources an agent can reach. You're scoping exposure as well as assigning tasks. If one agent is compromised or misbehaves, the damage stays contained.
Isolation is a feature.
## The mixture of experts analogy
The models themselves already work this way. The Mixture of Experts (MoE) architecture, used in models like Mixtral and DeepSeek, splits one neural network into multiple specialized sub-networks called "experts." A gating mechanism routes each input to the most relevant experts, so only a small subset of the total parameters is active at any time.
You get a model that is huge in total capacity and efficient to run, because it doesn't spend compute on the whole network for every token. Each expert gets good at its niche through repeated exposure to similar inputs during training.
The same applies to agent systems. A set of specialized agents, each trained or prompted for a narrow domain, will beat one generalist that tries to cover everything. What makes it work is the routing layer: something has to decide which specialist handles each request.
## Use a generalist as the orchestrator
That's where the generalist earns its place, as the router rather than the worker. A general-purpose agent becomes the orchestration layer. It figures out what the user wants, splits it into sub-tasks, and hands each one to the right specialist.
This is sometimes called "agents as tools." The orchestrator treats each specialist as a callable function. It manages context, handles handoffs, and assembles the final output. The specialists do the domain reasoning and the actual actions.
```mermaid
flowchart TD
  U[User request] --> O[Generalist orchestrator]
  O --> W[Writing agent]
  O --> D[Data agent]
  O --> P[Deployment agent]
  W --> CMS["CMS + style guide"]
  D --> A["Analytics (read only)"]
  P --> S["Staging only"]
```
Microsoft's agent orchestration patterns formalize a few versions of this: sequential pipelines where agents process output in stages, concurrent patterns where specialists work in parallel, and handoff patterns where agents pass control based on the task.
The orchestrator doesn't need deep expertise in anything. It needs to understand requests and route them. That's a much simpler job, and generalist models are already good at it.
## How many agents is too many?
Probably more than you think. A well-designed system could have anywhere from five to a hundred specialized agents, each on a different slice of your workflow. Sounds extreme until you count the human roles you already have.
Take a typical software company. You might have agents for:
- Triaging support tickets
- Drafting documentation
- Reviewing pull requests
- Monitoring production alerts
- Generating weekly reports
- Updating your CRM after sales calls
- Scheduling meetings based on team availability
Each is its own domain with its own tools, access patterns and quality bar. Stuffing them all into one agent is like hiring one person for seven jobs. It works until it doesn't.
Specialized agents are modular. If the documentation agent starts producing bad output, you fix that one agent. Swap its model, refine its prompt, give it better tools. Everything else keeps running. Try that with a monolithic generalist.
## Getting started
You don't need a hundred agents on day one. Start with one high-value workflow where a generalist is underperforming, or where broad access makes you nervous.
1. **Pick the domain.** A task with clear boundaries, like drafting blog posts, processing invoices or triaging bugs.
2. **Scope the tools.** Give the agent only what it needs. A writing agent gets your content management system and web search. Nothing else.
3. **Define the interface.** Decide what inputs the agent takes and what it returns. That makes it easy to plug into an orchestrator later.
4. **Add an orchestrator when you need one.** Once you have two or three specialists, add a lightweight general agent that routes requests to the right one.
Your agent "team" grows the way a real team does: one hire at a time, each with a clear role.
## Generalists are a starting point
General-purpose agents are a fine place to start and a bad place to stop. Practical AI is going to look like a coordinated team of specialists, each good at its job, connected by an orchestration layer that knows who to call.
Mixture of Experts showed that focused experts inside a model beat scaling one dense network. Same logic at the system level. Build small, focused agents. Isolate their access. Let them work together through well-defined interfaces.
Dozens of agents running different parts of your workflow might feel like overkill. When each one is reliable, secure and easy to maintain, it isn't.
## References
1. NVIDIA, "What Are Multi-Agent Systems?" [https://www.nvidia.com/en-us/glossary/multi-agent-systems/](https://www.nvidia.com/en-us/glossary/multi-agent-systems/)
2. Anthropic, "Building Effective Agents." [https://www.anthropic.com/research/building-effective-agents](https://www.anthropic.com/research/building-effective-agents)
3. Microsoft Learn, "AI Agent Orchestration Patterns." [https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns](https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns)
4. IBM, "What is Mixture of Experts?" [https://www.ibm.com/think/topics/mixture-of-experts](https://www.ibm.com/think/topics/mixture-of-experts)
5. NVIDIA, "What Is Mixture of Experts (MoE) and How It Works?" [https://www.nvidia.com/en-us/glossary/mixture-of-experts/](https://www.nvidia.com/en-us/glossary/mixture-of-experts/)
6. Enkrypt AI, "Top Business Benefits of Using Specialized Task AI Agents." [https://www.enkryptai.com/blog/what-are-specialized-task-ai-agents-benefits-features-use-cases-explained](https://www.enkryptai.com/blog/what-are-specialized-task-ai-agents-benefits-features-use-cases-explained)
7. Emergent Mind, "Specialized Agents in Multi-Agent Systems." [https://www.emergentmind.com/topics/specialized-agents](https://www.emergentmind.com/topics/specialized-agents)
8. Anthropic, "Donating the Model Context Protocol." [https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation)
9. Wang et al., "Mixture-of-Agents Enhances Large Language Model Capabilities." arXiv, 2024. [https://arxiv.org/html/2406.04692v1](https://arxiv.org/html/2406.04692v1)
10. Langfuse, "Comparing Open-Source AI Agent Frameworks." [https://langfuse.com/blog/2025-03-19-ai-agent-comparison](https://langfuse.com/blog/2025-03-19-ai-agent-comparison)
