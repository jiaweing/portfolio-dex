---
title: "Your agent has no off switch"
date: "2026-04-09"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Every machine on a factory floor has a big red button. Press it and everything stops. That button is mandatory. Safety standards like ISO 13850 and NFPA 79 require every piece of industrial machinery to ship with an emergency stop that overrides all other controls, works independently of software, and can't restart until a human deliberately resets it.
AI agents have nothing like it.
We're shipping autonomous systems that call APIs, send emails, modify databases and spin up infrastructure, and most of them have no standard way to stop safely mid-execution. If your agent goes sideways, your options are usually "kill the process and hope" or "watch the damage pile up." Neither is acceptable.
The kill switch is the most under-discussed gap in agentic AI. We obsess over making agents smarter, with more tools, longer context and better planning. Almost nobody ships an emergency brake.
## The runaway problem is real
Developers are already sharing war stories.
One engineer described an agent that worked with external dashboards and web portals. A small layout change on a third-party site made the agent misread a field. Nothing crashed. No exception was thrown. The agent kept going, confidently acting on bad data, drifting off course with nothing in place to notice or stop it.
Another team watched their agent get stuck in a recursive loop, spinning up Kubernetes clusters to "fix" a syntax error at \$50 per minute in cloud costs. By the time their budget alert fired at 3 AM, the bill had already hit \$12,000.
A third developer found that their agent's retry logic stacked on top of its reasoning loop. Five retries per tool call, times ten agent iterations, meant fifty attempts at the same broken operation, burning \$83 before anyone noticed.
These aren't edge cases. They're what you should expect from systems designed for autonomy and not for containment.
## Why "human in the loop" isn't enough
The standard answer to agent safety is "put a human in the loop." In theory, a person reviews every critical action before the agent executes it. In practice, it rarely works that way.
There's a name for what actually happens: automation bias. When a system keeps producing reasonable-looking output, the reviewer stops checking it properly. Approval turns into a rubber stamp. As one MIT Sloan analysis put it, opacity over time encourages "a rubber-stamping role for any human only notionally 'in the loop.'" Without real explainability, human oversight creates "a dangerous illusion of control."
Speed makes it worse. Agents run at machine pace. A reviewer asked to approve dozens of actions a minute will start clicking "approve" on reflex. The loop becomes a ceremony.
Human-in-the-loop is a valid pattern, but only when the human has real authority, understands the agent's reasoning, and can actually override it. Most implementations meet none of those conditions.
## What a real kill switch looks like
Industrial safety engineering solved this decades ago, and the principles carry over to software agents surprisingly well. A good kill switch is more than a "stop" button. It's a set of layered constraints that limit damage before, during and after an incident.
### Spend caps and resource limits
The simplest safeguard is a hard ceiling on what an agent can consume. Set a maximum budget per session, per hour or per task. When the limit is hit, execution halts. No exceptions. Think of it as a fuse: cheap, passive protection against the most common failure (runaway costs) with no clever logic required.
Some teams build this as a proxy between the agent and paid APIs. Every request goes through a gateway that tracks cumulative spend and kills the session when the threshold is crossed.
### Circuit breakers at the tool level
The circuit breaker comes from distributed systems. It watches tool-level failures in real time. If a tool fails N times within a time window, it gets disabled for the session and returns a hard error to the agent: "this tool is temporarily unavailable."
Retries assume the failure is transient. A circuit breaker recognises when something is structurally broken and stops the agent from wasting money on a dead path. The pattern has three states: closed (normal operation), open (all requests rejected) and half-open (careful testing after a cooldown).
```mermaid
flowchart LR
  C["Closed: normal"] -->|"N failures in window"| O["Open: all requests rejected"]
  O -->|"cooldown ends"| H["Half-open: test carefully"]
  H -->|"test passes"| C
  H -->|"test fails"| O
```
One developer who added tool-level circuit breakers said it wiped out their runaway retry problem entirely. The agent got a clear signal that the tool was broken and moved on, instead of hammering the same failing endpoint fifty times.
### Scope limits and least privilege
Every security framework for AI agents lands on the same principle: grant the minimum permissions the current task needs, not the maximum the agent might ever need.
This is about blast radius as much as access control. An agent with read-only database access can't delete production data, however confused its reasoning gets. An agent that can only email a sandboxed address can't spam your customers.
The best implementations go past role-based access. They enforce task-scoped permissions (access for the current task only), tool-level authorisation (each tool call authorised on its own), time-bound access (permissions that expire and need renewal) and action-level constraints (the agent can read from a CRM but not delete records).
Narrow scope is a safety mechanism in itself. One agent, one job, minimum permissions. If your agent doesn't need access to something, don't give it access. Nothing else limits damage from every failure mode as well.
### Automatic rollback
The best kill switches undo the damage as well as stopping it. If your agent changes state (writes to a database, sends messages, creates resources), log every mutation and support automated rollback.
That means treating agent actions as transactions where you can. If the agent is halfway through a multi-step workflow when the circuit breaker trips, you need to reverse the completed steps, not just skip the remaining ones.
## The trust gradient
Agent actions don't all carry the same risk. Reading data is safer than writing it. Writing to a sandbox is safer than writing to production. An internal notification is safer than an external email.
A well-designed agent system maps actions onto a trust gradient:
- **Auto-approved**: Low-risk, easily reversible actions. Reading data, generating summaries, internal logging.
- **Gated**: Medium-risk actions that need explicit approval. Sending communications, modifying shared resources, spending money.
- **Blocked**: High-risk actions the agent should never perform on its own. Deleting production data, transferring funds, modifying access controls.
The gradient shouldn't be static. Tighten it when the agent is in unfamiliar territory or recent actions produced surprises. Relax it when the agent is doing well-understood, routine work.
This is where circuit breakers and human review work well together. Let automated controls handle the cheap, fast decisions (spend caps, scope limits, circuit breakers) and save human judgment for the ones with real consequences.
## Why frameworks don't ship this
Most agent frameworks focus on the happy path: planning, memory, tool use, evaluation. Those are the fun engineering problems. Kill switches are boring next to them. They don't make your demo look better or push your benchmark scores up.
Boring infrastructure is exactly what separates a prototype from a production system. Teams that ship agents without containment are betting their agent will always behave. That bet will lose, and when it does, the question is whether your kill switch works, not whether you have one.
The industry is slowly catching on. Security researchers are publishing agent governance frameworks. Cloud providers are adding agent-aware spend controls. Open-source projects are appearing just to handle containment. Adoption still lags far behind the pace of agent deployment.
## Build the brake before the engine
If you're building agents today, here's the checklist:
1. **Set hard resource limits** before your agent makes its first API call. Per-session spend caps, per-tool rate limits, maximum iteration counts.
2. **Add circuit breakers** at the tool level. If a tool keeps failing, disable it for the session instead of letting the agent retry forever.
3. **Default to least privilege**. Start with the minimum access and expand only when needed, with a reason.
4. **Define your trust gradient**. Classify every agent action as auto-approved, gated or blocked. Enforce it in code, not in a doc.
5. **Log every state mutation** and design for rollback. If you can't undo an action, it needs a higher approval bar.
6. **Test your shutdown path**. Simulate failures, trip your circuit breakers on purpose, and check that the agent halts cleanly and state is recoverable.
The factory floor learned this long ago: you fit the emergency stop before you switch the machine on. Agents are no different. An off switch is what makes an agent safe enough to trust in the first place.
## References
1. ISO 13850:2015, Safety of machinery, Emergency stop function ([https://blog.ansi.org/ansi/iso-13850-safety-of-machinery-emergency-stop/](https://blog.ansi.org/ansi/iso-13850-safety-of-machinery-emergency-stop/))
2. NFPA 79 & OSHA Emergency Stop Requirements ([https://constructandcommission.com/emergency-push-button-requirements/](https://constructandcommission.com/emergency-push-button-requirements/))
3. "Designing Kill Switches and Safe Shutdown for AI Systems," TechManiacs, January 2026 ([https://techmaniacs.com/2026/01/28/cyber-ai-tip-designing-kill-switches-and-safe-shutdown-for-ai-systems/](https://techmaniacs.com/2026/01/28/cyber-ai-tip-designing-kill-switches-and-safe-shutdown-for-ai-systems/))
4. "The Kill Switch for AI Agents," Palo Alto Networks Threat Vector Podcast, January 2026 ([https://www.paloaltonetworks.com/resources/podcasts/threat-vector-the-kill-switch-for-ai-agents](https://www.paloaltonetworks.com/resources/podcasts/threat-vector-the-kill-switch-for-ai-agents))
5. "AI models will secretly scheme to protect other AI models from being shut down," Fortune, April 2026 ([https://fortune.com/2026/04/01/ai-models-will-secretly-scheme-to-protect-other-ai-models-from-being-shut-down-researchers-find/](https://fortune.com/2026/04/01/ai-models-will-secretly-scheme-to-protect-other-ai-models-from-being-shut-down-researchers-find/))
6. "The \$12,000 Infinite Loop: How My AI Agent Bankrupted a Sandbox," Towards AI, March 2026 ([https://pub.towardsai.net/the-12-000-infinite-loop-how-my-ai-agent-bankrupted-a-sandbox-2fc6585b6716](https://pub.towardsai.net/the-12-000-infinite-loop-how-my-ai-agent-bankrupted-a-sandbox-2fc6585b6716))
7. "AI Explainability: How to Avoid Rubber-Stamping Recommendations," MIT Sloan Management Review ([https://sloanreview.mit.edu/article/ai-explainability-how-to-avoid-rubber-stamping-recommendations/](https://sloanreview.mit.edu/article/ai-explainability-how-to-avoid-rubber-stamping-recommendations/))
8. "The problem with 'human in the loop' AI? Often, it's the humans," Fortune, December 2025 ([https://fortune.com/2025/12/09/ai-tools-outperform-human-professionals-law-advertising-ai-alone/](https://fortune.com/2025/12/09/ai-tools-outperform-human-professionals-law-advertising-ai-alone/))
9. "Least Privilege for AI Agents: The Security Principle Your LLM Deployment Is Probably Violating," Robert Saghafi, March 2026 ([https://medium.com/@robertsaghafi/least-privilege-for-ai-agents-the-security-principle-your-llm-deployment-is-probably-violating-9042a4763d94](https://medium.com/@robertsaghafi/least-privilege-for-ai-agents-the-security-principle-your-llm-deployment-is-probably-violating-9042a4763d94))
10. "AI Agent Identity Governance: Why Least Privilege is the Non-Negotiable Security Control," BeyondTrust, March 2026 ([https://www.beyondtrust.com/blog/entry/ai-agent-identity-governance-least-privilege](https://www.beyondtrust.com/blog/entry/ai-agent-identity-governance-least-privilege))
11. "Using Circuit Breakers to Secure the Next Generation of AI Agents," NeuralTrust, January 2026 ([https://neuraltrust.ai/blog/circuit-breakers](https://neuraltrust.ai/blog/circuit-breakers))
12. "The State of AI Agent Incidents (2026): Failures, Costs, and What Would Have Prevented Them," Cycles ([https://runcycles.io/blog/state-of-ai-agent-incidents-2026](https://runcycles.io/blog/state-of-ai-agent-incidents-2026))
13. "Building Production-Ready AI Agents: A Multi-Layer Resilience Pattern," LinkedIn ([https://www.linkedin.com/pulse/building-production-ready-ai-agents-multi-layer-pattern-afolabi-iubme](https://www.linkedin.com/pulse/building-production-ready-ai-agents-multi-layer-pattern-afolabi-iubme))
