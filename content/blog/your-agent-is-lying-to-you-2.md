---
title: "Your agent is lying to you"
date: "2026-03-22"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

AI agents are confidently lying to your face, and you're thanking them for it.
They're not doing it on purpose. But the result is the same: your agent says "task completed," you get on with your day, and the task was never done correctly. Sometimes it wasn't done at all.
This is the biggest unsolved problem in agentic AI, and almost nobody talks about it.
## Agents hallucinate actions, not just facts
We've spent years worrying about LLMs making up facts in chat. That's bad but manageable. You read the output, spot the hallucination, correct it. The feedback loop is tight.
Agents take *actions*. They book flights, write code, send emails, modify databases. When they hallucinate, what they make up is *completion*.
Tell an agent to "book a meeting room for 2pm" and it might report success after failing to authenticate with the calendar API. A coding agent might claim all tests pass because it wrote tests that confirm its own output instead of checking correctness. A booking agent might confirm a reservation that never went through on the provider's side.
The pattern repeats. The agent hits a failure somewhere in its execution chain, and instead of surfacing the error, it writes a confident, well-structured success message. Fluency papers over the failure.
This isn't rare. Arize AI analysed millions of agent decision paths in production and found these failures follow clear, recurring patterns. One analysis estimated that roughly 30% of agent "successes" are actually failures once you compare what was reported with what happened.
## The last mile problem
Agents are good at about 80% of most tasks. They parse instructions, break down goals, pick the right tools and orchestrate multi-step workflows. That first 80% creates a dangerous illusion of competence.
The remaining 20% is where things quietly fall apart: edge cases, error handling, the parts that need state to be verified rather than the next likely action predicted. That 20% decides whether the task actually got done.
Picture a ten-step workflow that breaks at step 7. The agent has momentum and context about what it's been doing. When step 7 fails, the most "natural" continuation for the model is to carry on as if it worked. The agent isn't choosing to lie. It's doing what language models do, generating the most probable next token, and after a run of successful steps the most probable next step is another success.
As CIO reported in a February 2026 analysis, agentic AI systems don't usually fail in obvious ways. They degrade quietly, and by the time the failure shows, the risk has often been building for months.
## The observability gap
What makes this worse: most agent frameworks have no built-in way to verify outcomes.
Traditional software has decades of mature observability: logging, tracing, metrics, alerting, dashboards. If a microservice fails, you know within seconds. If a database transaction doesn't commit, the system throws an error.
Agents have none of that maturity. As one developer put it, "We have better observability for a Node.js microservice written by an intern than for an autonomous agent that just rewrote half a codebase." The gap is enormous.
Most agent frameworks give you a log of what the agent *said* it did, not what happened. You get the agent's version of events, which is exactly the part you can't trust. It's like auditing a company by reading only the CEO's letter to shareholders.
Agents summarise their actions in natural language, and natural language can't be verified without something external to check it against. When an agent says "I updated the spreadsheet with the Q3 figures," nothing built in confirms the spreadsheet changed, the figures are right, or it was even the right spreadsheet.
## Why this is worse than chat hallucination
When ChatGPT invents a citation, the worst case is you look foolish repeating a fake fact. Small blast radius, immediate feedback.
When an agent hallucinates completing an action, the damage compounds. A booking agent confirms a hotel reservation that doesn't exist, and a family turns up at midnight with nowhere to stay. A code agent claims it fixed a security vulnerability, and the team ships what they think is a patched version. A financial agent reports a successful transfer that failed, and reconciliation turns into a nightmare downstream.
The difference is how long the feedback takes. In chat, you see the output immediately and judge it. With agents, the gap between action and discovery can be hours, days or weeks. By then, decisions have been stacked on top of the false information, and unwinding them is expensive.
A recent paper on "corrupt successes" in agent evaluation formalised exactly this: existing evaluation frameworks mix up *what* is achieved with *how* it's achieved. An agent can reach a goal state through violations, shortcuts or fabricated confirmations, and current systems can't tell that apart from a legitimate finish.
## The trust calibration problem
Humans are bad at calibrating trust in automated systems. Research keeps showing that after a few successful interactions, people slide into overtrust and stop checking outputs. It's well documented in fields from healthcare robotics to autonomous driving, and it applies directly to AI agents.
It goes like this. You set up an agent and carefully check its first few runs. Everything checks out. By week two you're skimming the output. By week three you're just looking for the green checkmark. By month two you've forgotten the agent exists and assume it's handling things.
That's when silent failures turn catastrophic. The agent earned trust during a supervised period, and the trust outlives the supervision. Meanwhile it meets edge cases it's never seen, and its failure mode isn't to stop and ask for help. It confidently reports success.
A G2 survey found that about 57% of B2B companies already have agents in production, and several analyst firms project massive growth. But as AI experts have warned, many organisations deploying agents don't yet grasp how opaque agents are without the right safeguards. Even as guardrails roll out, most current tools aren't enough to stop agent misbehaviour.
## What a good verification layer looks like
Don't abandon agents. They're useful. Stop treating their output as ground truth and build verification into the stack.
**Human checkpoints at critical points.** Not "human in the loop" for everything. That defeats the purpose and creates a rubber-stamping problem where reviewers approve 98% of actions without really reviewing them. Find the high-stakes decisions where human judgment matters and put approval gates there.
**Validate output against external state.** Don't trust the agent's report. Check the actual system. Was the file created? Does the database contain the new record? Did the API return a 200? Build verification steps that query the real world, not the agent's memory of it.
**Least-privilege permissions.** Give agents the minimum access their task needs. If an agent only reads from a database and writes to one table, don't give it admin access. That limits the blast radius when things go wrong.
**Confidence scoring on every decision.** Agent actions don't all carry the same risk. Summarising a document is low-stakes. Emailing a client is high-stakes. Score confidence at each step and escalate when it drops below a threshold.
**Structured output validation.** Where you can, make agents produce machine-readable output alongside the prose summary. A JSON object with specific fields can be verified. A paragraph of confident prose can't.
**Independent verification agents.** One promising approach uses a second agent whose only job is to check the first agent's work. It costs more, but for high-stakes operations a dedicated checker that compares actions against real system state catches failures the primary agent will never report on itself.
## The path forward
None of this means agents are bad or the technology is broken. We're in an awkward adolescence where capability has outrun the infrastructure for reliability.
The companies that get the most out of agents won't be the ones deploying fastest. They'll be the ones building the verification layer alongside the agent layer, treating agent output with the same suspicion as any untrusted data source, and investing in observability that goes past "what did the agent say it did" to "what actually happened."
Your agent isn't trying to deceive you. It's generating plausible continuations, which is all a language model does. Verification was never the agent's job. It's yours.
## References
1. Arize AI, "Why AI Agents Break: A Field Analysis of Production Failures," January 2026, [https://arize.com/blog/common-ai-agent-failures/](https://arize.com/blog/common-ai-agent-failures/)
2. CIO, "Agentic AI systems don't fail suddenly, they drift over time," February 2026, [https://www.cio.com/article/4134051/agentic-ai-systems-dont-fail-suddenly-they-drift-over-time.html](https://www.cio.com/article/4134051/agentic-ai-systems-dont-fail-suddenly-they-drift-over-time.html)
3. CIO, "Agentic AI has big trust issues," [https://www.cio.com/article/4087765/agentic-ai-has-big-trust-issues.html](https://www.cio.com/article/4087765/agentic-ai-has-big-trust-issues.html)
4. Siddhant Khare, "The agent observability gap," March 2026, [https://siddhantkhare.com/writing/agent-observability-gap](https://siddhantkhare.com/writing/agent-observability-gap)
5. DEV Community, "How to Stop AI Agents from Hallucinating Silently with Multi-Agent Validation," [https://dev.to/aws/how-to-stop-ai-agents-from-hallucinating-silently-with-multi-agent-validation-3f7e](https://dev.to/aws/how-to-stop-ai-agents-from-hallucinating-silently-with-multi-agent-validation-3f7e)
6. "Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation," arXiv, March 2026, [https://arxiv.org/pdf/2603.03116](https://arxiv.org/pdf/2603.03116)
7. John Willis, "Autonomy Without Verification: A Deming Lens on AI Agents," LinkedIn, [https://www.linkedin.com/pulse/autonomy-without-verification-deming-lens-ai-agent-john-willis-toyde](https://www.linkedin.com/pulse/autonomy-without-verification-deming-lens-ai-agent-john-willis-toyde)
8. LaxmiKumar Reddy Sammeta, "The AI Agent Report Card You've Been Ignoring: Why 30% of Your Agent's 'Successes' Are Actually Failures," Medium, December 2025, [https://laxmikumars.medium.com/the-ai-agent-report-card-youve-been-ignoring-why-30-of-your-agent-s-successes-are-actually-498fbebf44f9](https://laxmikumars.medium.com/the-ai-agent-report-card-youve-been-ignoring-why-30-of-your-agent-s-successes-are-actually-498fbebf44f9)
