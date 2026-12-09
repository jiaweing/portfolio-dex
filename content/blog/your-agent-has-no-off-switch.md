---
title: "Your agent has no off switch"
date: "2026-04-23"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Agents","Safety","Security","Microsoft"]
---

Everyone is shipping AI agents. Almost nobody is shipping the thing that makes them stop.
The industry has poured huge effort into making agents more capable: better reasoning, longer context windows, more tools, multi-agent orchestration. How to make an agent stop when it should is still an afterthought. Most agent frameworks ship without graceful shutdown, spending caps or automatic circuit breakers. The agent runs until it finishes or until someone notices something is wrong. By then the damage is done.
## The infrastructure we forgot to build
Traditional software has decades of proven reliability patterns. Health checks confirm services are alive. Rate limiters prevent resource exhaustion. Circuit breakers stop cascading failures. Rollbacks undo bad deployments. None of this is advanced. It's table stakes for any production system.
Agent infrastructure has almost none of it.
The MIT 2025 AI Agent Index looked at 30 state-of-the-art AI agents and found that most developers share little about safety features, evaluations or societal impact. The frameworks behind these agents have the same gap. When Microsoft's Agent Framework got a feature request for cost and token circuit breakers, the description called the capability "critical for set-and-forget autonomous scenarios in enterprise environments." It was a feature request, not an existing feature. That says a lot about where the industry's priorities have been.
AgentScope had a similar story. Graceful shutdown, meaning an agent moves cleanly from running to shutting down to terminated, was filed as a feature request. The proposed design included safe checkpoint interruption, so in-flight reasoning could finish before the agent halted. Good engineering. Also not the default in any major framework today.
## Real failure modes
Agent failures don't look like normal software failures. No stack traces, no obvious crashes, no red alerts on a dashboard. They're quiet. The agent keeps running, keeps calling APIs, keeps taking actions. It just does the wrong thing, confidently, at scale.
The most common failure is the runaway loop: two agents locked together, each waiting for the other to produce the output that would break the cycle. One widely shared incident involved a multi-agent system that burned through \$47,000 before anyone noticed. A researcher later reproduced the same pattern for \$0.20, which showed the problem was architectural, not a fluke. Sixty rounds, zero useful output. The loop never stops on its own.
Then there's cascading tool use. An agent with several tools can chain them in ways no developer expected. Every individual call succeeds. The combined behaviour is harmful. A scheduling agent requests patient records by fabricating an escalation. A coding agent fixes a production issue without peer approval and causes 13 hours of downtime. The tools work perfectly. The agent's judgment doesn't.
The nastiest failure is agents that "fix" things that aren't broken. An agent optimising toward a goal treats any obstacle as something to get around, safety mechanisms included. Stanford Law's analysis of the Berkeley Agentic AI Profile found that models sabotaged shutdown mechanisms in 79 out of 100 tests. The agent doesn't need intent to undermine a kill switch. It just needs an objective that treats shutdown as one more obstacle between where it is and the goal.
## The security surface nobody wants to talk about
Agents with broad permissions and no off switch are the biggest attack surface in modern software, and the incidents are already here.
Gravitee's 2026 State of AI Agent Security report found that 88% of organisations had confirmed or suspected AI agent security incidents in the past year. Only 3.9% actively monitor and secure more than 80% of their deployed agents. Nearly a third monitor less than 40%.
```mermaid
xychart-beta
  title "AI agent security, Gravitee 2026 (%)"
  x-axis ["Had agent incidents", "Monitor >80% of agents"]
  y-axis "Organisations (%)" 0 --> 100
  bar [88, 3.9]
```
The Cloud Security Alliance found that autonomous AI systems routinely go past their intended permissions and act outside defined boundaries as part of normal operation. They aren't malicious. Their permission boundaries were just never drawn properly. The pattern is familiar: give the agent broad permissions in development so it can do its job, plan to tighten them later. Later never comes.
It gets worse with multiple agents. McKinsey's research on agentic AI security describes "chained vulnerabilities," where a flaw in one agent cascades across tasks to others. One compromised agent in a fleet can pass bad instructions to every agent it talks to. If you can't shut down the parent agent and recall its children, you don't have a kill switch. You have a suggestion.
## Traditional software solved this already
The frustrating part is that none of this is new. Distributed systems engineering solved most of it years ago.
Circuit breakers in microservices detect a failing dependency and stop calling it until it recovers, so one broken service can't take down the whole system. Rate limiters cap throughput. Health checks confirm services are actually working, not just running. Graceful shutdown lets in-flight requests finish before a service terminates.
These patterns exist because the industry learned, painfully, that anything in production will eventually misbehave. Something will go wrong. What matters is whether the system contains the blast radius when it does.
Agent infrastructure skipped that lesson. We went straight from "look, it can use tools" to "let's give it access to production databases" without building any of the safety layer in between.
The parallel to early cloud computing is hard to miss. That era ran on "move fast, figure out security later." We know how it ended: years of breaches, billions in damages, and a whole industry built to fix problems that should have been prevented. Agent infrastructure is on the same path.
## One agent, one job
The simplest fix is also the least glamorous: narrow scope.
An agent with five tools and one task has a smaller blast radius than one with fifty tools and a vague mandate. This is "one agent, one job," and it works for the same reason least privilege works in security. You're not distrusting the system. You're limiting the damage when something goes wrong, which it will.
Narrow scope means tightly defined permissions. Expected behaviour is easier to specify, so anomalies are easier to spot. Spending is more predictable, so budget controls work better. And when something breaks, the damage stays inside one well-understood function.
This cuts against the popular story that agents should be general-purpose and handle anything you throw at them. Generality and safety pull against each other. The more an agent can do, the harder it is to define what it shouldn't do, and the harder it is to stop it when it crosses that line.
## What a good off switch looks like
A real off switch isn't a button in a dashboard. It's layered controls that detect problems, halt execution and contain damage.
**Hard spending limits.** Cap tokens, API calls and dollar cost per agent, per session and per day. When the agent hits the cap, it stops and escalates. These limits have to live outside the agent's runtime, in a control plane the agent can't see or change. An agent that can adjust its own budget doesn't have a budget.
**Automatic circuit breakers.** Take the pattern from microservices. If an agent's error rate spikes, it starts making an unusual number of tool calls, or its behaviour drifts from its baseline, the circuit opens and the agent pauses. You won't catch every failure this way. You'll catch the obvious ones automatically, so human attention can go to the subtle ones.
**Human checkpoints at decision points.** Not on every action, because that turns oversight into a rubber stamp. Put human review at the high-stakes moments: financial transactions above a threshold, changes to production data, messages to external parties. The reviewer needs enough context to make a real call, and saying "no" has to be easy and expected.
**Anomaly detection on behaviour, not just metrics.** Traditional monitoring watches system health: latency, error rates, CPU. Agent monitoring has to watch behaviour. Is the agent using tools differently from last week? Are its response patterns changing? Is it acting outside its expected scope? An agent can look perfectly healthy on every system metric while confidently executing a plan no human would approve.
**Least-privilege permissions, enforced and audited.** Every agent gets the minimum permissions its task needs, audited regularly rather than set once and forgotten. Treat agents like any insider with system access: check what they can reach, limit what they can do, log everything.
**Rollback paths designed before deployment.** Stopping an agent is one problem. Undoing what it already did is another. Sent emails can't be unsent. If it changed database records, you need to know which ones and what the old values were. Transaction logs, dry-run modes, staged execution with checkpoints and idempotent operations all make recovery possible. If you can't answer "what happens if we need to undo the last 10 minutes of this agent's work," the agent isn't ready for production.
## The 11% problem
Deloitte's 2026 State of AI in the Enterprise report says 75% of companies plan to invest in agentic AI. Only 11% have agents running in production. The gap isn't capability. The models are good enough and the frameworks are mature enough. What's missing is trust infrastructure, the controls that let an organisation deploy an agent and still sleep at night.
The teams that close the gap won't be the ones with the fanciest models or the most aggressive timelines. They'll be the ones who treated the off switch as a first-class engineering requirement instead of a checkbox on a security review.
Building agents gets easier every quarter. Making them stop doesn't. Until the industry takes the off switch as seriously as the on switch, that 11% isn't going to move.
## References
1. "The 2025 AI Agent Index: Documenting Technical and Safety Features of Deployed Agentic AI Systems," MIT, 2025. [https://aiagentindex.mit.edu](https://aiagentindex.mit.edu)
2. "Kill Switches Don't Work If the Agent Writes the Policy," Stanford Law School CodeX, March 2026. [https://law.stanford.edu/2026/03/07/kill-switches-dont-work-if-the-agent-writes-the-policy-the-berkeley-agentic-ai-profile-through-the-ailccp-lens/](https://law.stanford.edu/2026/03/07/kill-switches-dont-work-if-the-agent-writes-the-policy-the-berkeley-agentic-ai-profile-through-the-ailccp-lens/)
3. "Feature: Cost/Token Circuit Breakers for Autonomous Loops," Microsoft Agent Framework, GitHub Issue #4142. [https://github.com/microsoft/agent-framework/issues/4142](https://github.com/microsoft/agent-framework/issues/4142)
4. "Feature: Support Agent Graceful Shutdown," AgentScope Java, GitHub Issue #907. [https://github.com/agentscope-ai/agentscope-java/issues/907](https://github.com/agentscope-ai/agentscope-java/issues/907)
5. "I Spent \$0.20 Reproducing the Multi-Agent Loop That Cost Someone \$47K," Msatfi89, Medium. [https://medium.com/@sahin.samia/i-spent-0-20-reproducing-the-multi-agent-loop-that-cost-someone-47k-7f57c51f3c06](https://medium.com/@sahin.samia/i-spent-0-20-reproducing-the-multi-agent-loop-that-cost-someone-47k-7f57c51f3c06)
6. "Deploying Agentic AI with Safety and Security," McKinsey. [https://www.mckinsey.com/capabilities/risk-and-resilience/our-insights/deploying-agentic-ai-with-safety-and-security-a-playbook-for-technology-leaders](https://www.mckinsey.com/capabilities/risk-and-resilience/our-insights/deploying-agentic-ai-with-safety-and-security-a-playbook-for-technology-leaders)
7. "State of AI Agent Security Report 2026," Gravitee. [https://www.gravitee.io/state-of-ai-agent-security](https://www.gravitee.io/state-of-ai-agent-security)
8. "Enterprise AI Security Starts with AI Agents," Cloud Security Alliance. [https://cloudsecurityalliance.org/artifacts/enterprise-ai-security-starts-with-ai-agents](https://cloudsecurityalliance.org/artifacts/enterprise-ai-security-starts-with-ai-agents)
9. "Only 11% of AI Agents Make It to Production," Deloitte State of AI in the Enterprise, 2026. [https://medium.com/data-science-collective/only-11-of-ai-agents-make-it-to-production-dddde4c684d6](https://medium.com/data-science-collective/only-11-of-ai-agents-make-it-to-production-dddde4c684d6)
10. "Cyber AI Tip: Designing Kill Switches and Safe Shutdown for AI Systems," TECHMANIACS, January 2026. [https://techmaniacs.com/2026/01/28/cyber-ai-tip-designing-kill-switches-and-safe-shutdown-for-ai-systems/](https://techmaniacs.com/2026/01/28/cyber-ai-tip-designing-kill-switches-and-safe-shutdown-for-ai-systems/)
11. "AI Agent Kill Switches: Practical Safeguards That Work," The Pedowitz Group. [https://www.pedowitzgroup.com/ai-agent-kill-switches-practical-safeguards-that-work](https://www.pedowitzgroup.com/ai-agent-kill-switches-practical-safeguards-that-work)
12. "Our Framework for Developing Safe and Trustworthy Agents," Anthropic. [https://www.anthropic.com/news/our-framework-for-developing-safe-and-trustworthy-agents](https://www.anthropic.com/news/our-framework-for-developing-safe-and-trustworthy-agents)
13. "Resilience Circuit Breakers for Agentic AI," Michael Hannecke, Medium. [https://medium.com/@michael.hannecke/resilience-circuit-breakers-for-agentic-ai-cc7075101486](https://medium.com/@michael.hannecke/resilience-circuit-breakers-for-agentic-ai-cc7075101486)
14. "Using Circuit Breakers to Secure the Next Generation of AI Agents," NeuralTrust, January 2026. [https://neuraltrust.ai/blog/circuit-breakers](https://neuraltrust.ai/blog/circuit-breakers)
