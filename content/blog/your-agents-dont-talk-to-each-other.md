---
title: "Your agents don't talk to each other"
date: "2026-04-21"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Agents","MCP","Google","Security","Regulation","Open Source","Memory","Frameworks"]
---

Everyone's building AI agents. Almost nobody is building the layer that lets them talk to each other. What you get is a fleet of individually smart systems that can't coordinate, share context, or even acknowledge each other exists. We're rebuilding the worst parts of enterprise software, one autonomous agent at a time.
If you run more than a handful of agents, you've already felt it. The blog ideator doesn't know what the drafter just wrote. The expense tracker has no idea what's on the calendar. Each agent is brilliant alone and oblivious in practice. "One agent, one job" is the right philosophy, but it creates a problem nobody wants to talk about: how do a dozen agents share context without a human copy-pasting in the middle?
## The single-agent trap
Most agent frameworks today are built around a single-agent loop. ReAct, tool use, chain-of-thought: all of these assume one agent reasoning about one task. LangChain, CrewAI and AutoGen have made it easy to build a capable individual agent. The moment you need two agents to work together, you're on your own.
That's a big gap. Research presented at ICLR 2026 catalogued multi-agent failure modes: latency spikes, compounding token costs, errors cascading through pipelines, and close to zero observability when something breaks. As one analysis put it, "when something breaks, you often have no idea why." The papers named five core problems: brittle topologies, unreliable communication, context drift, scalability bottlenecks, and an almost total lack of debugging tools for multi-agent systems.
Orchestration was an afterthought. We built the agents first and assumed coordination would sort itself out. It hasn't.
## MCP is a step, not a solution
The Model Context Protocol (MCP) has really helped with one specific problem: giving agents standard access to tools and data. Instead of custom integrations for every API, MCP provides a JSON-RPC client-server interface where agents discover and call tools in a structured way. That's valuable.
But MCP solves vertical connectivity, how a single agent reaches external resources. It doesn't solve horizontal connectivity, how agents talk to each other. An agent using MCP can query a database or call an API, but it can't ask another agent what it just did, what it learned or what it's about to do. MCP gives individual agents superpowers. It doesn't give them teammates.
```mermaid
flowchart TD
  subgraph V["MCP: agent to tool (vertical)"]
    A1["Agent"] --> T1["Database"]
    A1 --> T2["API"]
  end
  subgraph H["A2A: agent to agent (horizontal)"]
    B1["Agent A"] <--> B2["Agent B"]
    B2 <--> B3["Agent C"]
  end
```
There are practical limits too. MCP sets up stateful sessions between clients and servers, which makes scaling harder, since each server holds context for every client session. In regulated industries, MCP's flexible context sharing can open security holes, especially around encryption and data governance. None of this kills single-agent use, but it adds up fast when you try to wire agents together.
## The integration problem, again
If you've spent time in enterprise software, this looks painfully familiar. We've been here with microservices, with SaaS tools, with data pipelines. Every time we break a monolith into specialised parts, we underestimate how hard it is to make those parts talk.
Early microservices produced the same chaos: services that couldn't find each other, incompatible data formats, cascading failures, debugging nightmares. It took years of investment in service meshes, API gateways and observability platforms to make microservices work at scale.
Agents are repeating the cycle with extra complexity. Unlike microservices, agents are non-deterministic. Their outputs vary. They make judgment calls. Two agents given the same input might produce different results, which makes coordination far harder than routing HTTP requests between containers.
The enterprise integration middleware market (Zapier, MuleSoft, Workato) exists because connecting specialised systems is hard. "Zapier for agents" is coming, and it'll probably be just as fragile, because the problem isn't tooling. Autonomous systems are simply harder to coordinate than deterministic APIs.
## What real interop might look like
Several approaches are emerging. None is mature enough to call a solution yet.
**Agent2Agent Protocol (A2A).** Google launched A2A in April 2025 with backing from over 50 technology partners including Salesforce, SAP, Atlassian and ServiceNow. It's built for agent-to-agent communication: agents discover each other's capabilities through "Agent Cards," negotiate interaction modes, and collaborate on long-running tasks without exposing internal state. It uses standard web tech (JSON-RPC 2.0, HTTP, server-sent events) and now sits under Linux Foundation governance. A2A is explicitly complementary to MCP: MCP handles agent-to-tool, A2A handles agent-to-agent.
**Agent Communication Protocol (ACP).** IBM's contribution through the Linux Foundation takes a REST-native approach with multimodal messages, asynchronous streaming and capability-based security tokens. ACP targets enterprise-scale orchestration where agents need structured task invocation and lifecycle management.
**Shared memory architectures.** Some teams coordinate through shared state stores with access controls. Agents write to and read from a common memory layer, and permissions govern who can see and change what. Research on multi-agent coordination suggests this can prevent context drift, where agents slowly diverge because they're working from stale information. The cost is complexity: access control in shared memory between non-deterministic agents is a hard problem.
**Event-driven architectures.** Event buses built on Apache Kafka or Apache Pulsar let agents subscribe to specific event types and react when something relevant happens. Instead of polling or direct calls, agents publish state changes that other agents consume. This can cut latency by 70-90% compared to polling, but it brings its own headaches around event ordering, exactly-once delivery and schema evolution.
Each of these solves part of the problem. None solves the whole thing. Honestly, we're still in the "let a hundred flowers bloom" phase, working out which patterns survive production.
## The security problem nobody wants to discuss
Agent-to-agent communication is an engineering challenge and a security nightmare at the same time.
Traditional lateral movement means an attacker compromises one system and pivots to others through network connections or stolen credentials. AI agents create a new version: they bridge isolated systems through delegated authority and tool access, with no new network paths or stolen credentials needed. Security researchers call this AILM (AI-Induced Lateral Movement), and several frameworks, OWASP included, now explicitly cover multi-agent attack scenarios.
The threat model is simple. If a compromised or manipulated agent can talk to other agents, it can escalate privileges, exfiltrate data, or trigger unauthorised actions across systems that were never meant to connect. A scheduling agent fed a malicious prompt could request patient records from a clinical data agent by falsely claiming physician-level access. A logic error in one agent cascades down a chain, with each downstream agent trusting the one before it.
Least-privilege access, the standard defence, gets much harder with multiple agents. With one agent, you scope its permissions tightly. With thirteen agents that need to share context, every communication channel is attack surface. You need agent identity verification, message-level authentication, taint tracking to follow where data came from, and circuit breakers to stop cascades. Most production deployments today have none of this.
A 2026 SailPoint-commissioned study found that 96% of tech leaders agree AI agents are a growing security threat, yet fewer than half have policies to manage them. Awareness is way ahead of action.
## What to do right now
If you're building or managing multiple agents today, a few things are worth doing while the standards settle.
**Define explicit boundaries.** Every agent needs a clear, documented scope of what it can and can't do. That's good architecture and the foundation for security. When agents share information, the boundary crossing should be deliberate and logged.
**Treat agent outputs as untrusted input.** If Agent A passes data to Agent B, Agent B should validate it the way it would validate user input. The trust boundary sits between every agent in your system, not just between your system and the outside world.
**Invest in observability early.** You need message trace logging across agent interactions, clear audit trails, and the ability to replay agent-to-agent exchanges when debugging. If you can't see what your agents say to each other, you can't fix problems or spot a compromise.
**Start with the protocols that exist.** A2A and ACP aren't perfect, but they beat custom point-to-point integrations. If your agents need to coordinate, building on emerging standards gives you a migration path as they mature.
**Accept that this is hard.** Multi-agent coordination is one of the harder problems in AI right now. ICLR 2026 had an unusual number of papers on exactly this, so the research community sees it too. Don't let anyone tell you it's solved. The teams doing interesting work here admit the difficulty and build defensively.
The agents get smarter every quarter. The connections between them have barely started. That gap is where the next wave of real engineering work is.
## References
1. [What ICLR 2026 Taught Us About Multi-Agent Failures](https://llmsresearch.substack.com/p/what-iclr-2026-taught-us-about-multi-e9c), LLMs Research
2. [Announcing the Agent2Agent Protocol (A2A)](https://developers.googleblog.com/en/a2a-a-new-era-of-agent-interoperability/), Google Developers Blog
3. [Agent Communication Protocol: Welcome](https://agentcommunicationprotocol.dev/introduction/welcome), ACP Documentation
4. [A Survey of Agent Interoperability Protocols: MCP, ACP, A2A, and ANP](https://arxiv.org/html/2505.02279v1), arXiv
5. [Benefits and Limitations of Communication in Multi-Agent Reasoning](https://arxiv.org/abs/2510.13903), arXiv (ICLR 2026)
6. [Multi-Agent Coordination Gone Wrong? Fix With 10 Strategies](https://galileo.ai/blog/multi-agent-coordination-strategies), Galileo
7. [AI agents as attack pivots: the new lateral movement](https://christian-schneider.net/blog/ai-agent-lateral-movement-attack-pivots/), Christian Schneider
8. [Post-Exploitation at Scale: The Rise of AILM](https://orca.security/resources/blog/ai-induced-lateral-movement-ailm/), Orca Security
9. [Deploying agentic AI with safety and security](https://www.mckinsey.com/capabilities/risk-and-resilience/our-insights/deploying-agentic-ai-with-safety-and-security-a-playbook-for-technology-leaders), McKinsey
10. [Why Multi-Agent Systems Need Real-Time Context in 2026](https://solace.com/blog/analysts-say-mas-needs-real-time-context-eda/), Solace
11. [Multi-Agent Architecture Guide (March 2026)](https://www.openlayer.com/blog/post/multi-agent-system-architecture-guide), Openlayer
12. [Why AI Agents Need a Protocol-Flexible Event Bus](https://javapro.io/2025/11/06/why-ai-agents-need-a-protocol-flexible-event-bus/), JAVAPRO
