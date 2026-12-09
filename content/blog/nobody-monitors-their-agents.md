---
title: "Nobody monitors their agents"
date: "2026-04-17"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: ["Agents","LLMs","Hallucinations","Security","Privacy","Open Source"]
---

Everyone is shipping AI agents. Almost nobody is monitoring them.
Agent observability is where logging was for microservices in 2015. Obviously necessary, universally ignored. Recent industry data says over 3 million AI agents are running inside corporations right now, and only about 47% of them are monitored. In manufacturing and telecommunications that figure drops to half. We've built a new kind of autonomous software and deployed it at scale with basically no visibility into what it does.
The tools exist. The habit doesn't. If you're running agents in production without observability, you're not moving fast. You're hoping nothing goes wrong.
## The black box between input and output
Agents make decisions, and that's what separates them from normal software. A conventional API takes an input, runs deterministic logic and returns an output. An agent takes an input, reasons about it, picks which tools to call, interprets intermediate results, then decides what to do next. The execution path is dynamic. It shifts with context, model behavior and the state of external systems.
Most teams treat agents like API endpoints. Log the input, log the output, done. But the part that breaks is everything in between. Which tools did the agent call? What did it decide not to do? How much did that run cost? Did it hallucinate a tool argument? Did it retry three times before giving up?
Without that middle layer, debugging an agent is like debugging a distributed system with only access logs. You know something went wrong. You have no idea where or why.
## Traditional APM doesn't work here
If you come from backend engineering, your instinct is to reach for the stack you already run. Datadog, Grafana, Prometheus. Those tools are great at what they were built for: request latency, error rates, CPU utilization and throughput.
Agents don't fail the way services fail. A service returns a 200 or it doesn't. An agent can return a perfectly formatted response that's completely wrong. It can call the right tool with the wrong arguments. It can nail 9 out of 10 steps and then make a catastrophic mistake on step 10.
The math is brutal. An agent with 85% accuracy per step completes a 10-step workflow successfully only about 20% of the time. Every extra step compounds the error rate. Traditional APM has no concept of decision quality or reasoning correctness. It can tell you the request took 3.2 seconds. It can't tell you the agent picked the wrong tool on step 4 and confidently produced garbage from there on.
Agent observability needs different primitives. Metrics, logs and traces, plus evaluations and governance on top.
## What agent observability looks like
If you built an observability layer for agents from scratch, you'd need to capture five things.
**Trace every tool call.** Every time the agent invokes an external tool, API or function, you need a structured record of what was called, with what arguments, what came back and how long it took. It's distributed tracing, applied to the agent's decision graph instead of a service mesh.
**Log every decision branch.** When an agent picks between two actions, that decision point matters. You need the context it had, the options it considered (if your framework exposes them) and what it chose. This is where agent tracing differs most from traditional tracing. You're recording why, not just what.
**Track token spend and cost per run.** Agents get expensive. One complex workflow can involve dozens of LLM calls, each eating thousands of tokens. Without per-run and per-user cost attribution, you can't make sane decisions about rate limiting, model routing or pricing. One Reddit user running multi-agent systems in production said it plainly: cost per agent, per tool and per workflow is nearly impossible to track without dedicated tooling.
**Alert on anomalous behavior.** If an agent suddenly calls a tool 10x more than usual, or its average token use spikes, something changed. Maybe the prompt drifted. Maybe the model was updated. Maybe it's stuck in a retry loop. Anomaly detection for agents is still primitive compared to infrastructure monitoring, but you need it.
**Measure output quality over time.** This is the hardest part and the one most teams skip. You need automated checks on whether outputs are correct: LLM-as-a-judge evaluators, human review pipelines, regression suites that run against production traces. Without quality measurement you're counting tokens and hoping the outputs are fine.
## The security angle nobody talks about
An unmonitored agent with tool access is an unmonitored employee with admin credentials. Nobody would accept that for a human. We'd want access logs, audit trails, session recordings and anomaly alerts. Yet we hand agents the keys to our databases, APIs and internal systems and then don't watch what they do.
The data backs up the worry. Over 90% of healthcare organizations have had a security or data privacy incident tied to AI agents in the past year. In financial services, 88.7% of firms report agent-related security incidents. Researchers showed that 100% of tested LLMs can be compromised through inter-agent trust exploitation, where one agent manipulates another into running malicious payloads. A critical vulnerability in a popular open-source agent framework (CVE-2026-25253, CVSS 8.8) let attackers hijack agent connections through a single webpage and reach whatever the agent could reach: email, documents, code repositories, internal systems.
Agents have a different attack surface from normal software. Prompt injection, tool misuse, data exfiltration at machine speed, compromise cascading across multi-agent networks. Without observability you find out after the damage is done.
## Your agent fleet is a liability
If you run agents in production without observability, your agent fleet is a liability, not an asset.
Gartner predicts over 40% of agentic AI projects will be scrapped by 2027. The models are good enough. The systems around them weren't engineered for production. The three most common failure patterns (bad context management, brittle tool integrations, compounding errors) are all things observability catches early. Without it, you find them when a customer complains, or worse, when something quietly breaks and nobody notices for weeks.
I run 13+ agents across different workflows, and the pattern holds. The failures that hurt most are the silent ones. The agent that subtly changes behavior after a model update. The tool call that starts timing out now and then. The cost that creeps up 30% over a month because the agent found a less efficient reasoning path. None of these show up in traditional monitoring. All of them show up in agent-specific observability.
## What to instrument if you're starting today
Starting from zero, do it in this order.
**Start with structured tracing.** Unstructured logs can't rebuild the reasoning chain. Use OpenTelemetry's emerging `gen_ai` semantic conventions to get searchable, filterable span trees. Every agent run should produce one complete trace, not scattered log lines. Sample AI traces at 100%. Agent runs are span trees, and below a 1.0 sample rate you lose entire executions, not individual calls.
**Add cost attribution early.** Track cost by user, by workflow and by model. Most observability tools ship dashboards with per-model totals, but pricing and resource decisions need per-user and per-tier numbers.
**Set up basic quality evaluation.** Even a simple LLM-as-a-judge setup scoring a random sample of outputs beats nothing. You don't need perfect evaluation on day one. You need some signal on whether outputs are getting better or worse.
**Alert on behavioral changes.** Watch tool call frequency, token consumption, error rates and latency distributions. Set baselines during a stable period, then alert on deviations. The first time an alert catches a regression before a user reports it, it has paid for itself.

```mermaid
flowchart LR
    A[Structured tracing] --> B[Cost attribution]
    B --> C[Quality evaluation]
    C --> D[Behavioral alerts]
```

The tooling is maturing fast. Open-source options like Langfuse and MLflow do self-hosted tracing and evaluation. Platforms like Datadog's LLM Observability, Arize and Braintrust plug deeper into production monitoring stacks. OpenTelemetry is becoming the standard for cross-framework agent telemetry. The tools exist. Adoption doesn't.
## The "Datadog for agents" opportunity
If your deploy script is an agent, and more and more it is, shouldn't it get the same monitoring as your production services?
Whoever builds the definitive agent observability platform, combining tracing, evaluation, cost tracking, security monitoring and quality measurement in one product, owns a big category. It's a new infrastructure layer, as basic to agents as APM was to microservices.
Some incumbents are moving fast. Datadog shipped an AI Agents Console and an LLM Observability product. Splunk added AI Agent Monitoring with LLM-as-a-judge evaluators. Azure AI Foundry is building agent observability into its development lifecycle. The space is still fragmented, though. Most teams duct-tape 3-4 tools together and still fly blind when agents do something unexpected.
The winner will design around how agents fail, instead of bolting a logging feature onto an existing product. Decision-level visibility, not just request-level. Quality measurement, not just performance metrics. Security governance, not just access logs.
## Stop hoping, start watching
We've been here before. Early microservices teams shipped distributed systems without centralized logging, distributed tracing, health checks or circuit breakers. It worked until it didn't. Then everyone scrambled to add observability after the fact, which is always harder and more expensive than building it in.
Agents are at the same point now. Teams that build observability into their agent architecture from day one will scale. Everyone else will learn the hard way that autonomy without visibility is negligence.
You wouldn't deploy a production service without monitoring. Don't deploy a production agent without it either.
## References
1. PwC AI Agent Survey on enterprise agent adoption, [pwc.com](http://pwc.com)
2. Gartner prediction on agentic AI project failure rates, referenced via [Medium](https://medium.com/data-science-collective/why-ai-agents-keep-failing-in-production-cdd335b22219)
3. Industry research on unmonitored AI agents and security incidents across healthcare, financial services, and manufacturing sectors, [The Daily News Journal](https://www.dnj.com/press-release/story/63537/ai-agents-blamed-for-security-incidents-at-9-in-10-healthcare-firms-as-digital-workforce-goes-rogue/)
4. Research on inter-agent trust exploitation and LLM vulnerabilities, [arXiv](https://arxiv.org/html/2507.06850v5)
5. OpenTelemetry AI Agent Observability standards and semantic conventions, [opentelemetry.io](http://opentelemetry.io)
6. Microsoft Azure AI Foundry agent observability best practices, [Microsoft Azure Blog](https://azure.microsoft.com/en-us/blog/agent-factory-top-5-agent-observability-best-practices-for-reliable-ai/)
7. Sentry guide on AI agent observability and trace sampling, [Sentry Blog](https://blog.sentry.io/ai-agent-observability-developers-guide-to-agent-monitoring/)
8. Braintrust analysis of AI agent observability tools, [braintrust.dev](http://braintrust.dev)
9. Datadog AI agent monitoring capabilities, [Datadog Blog](https://www.datadoghq.com/blog/monitor-ai-agents/)
10. Langfuse open-source LLM observability and tracing, [langfuse.com](http://langfuse.com)
