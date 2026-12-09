---
title: "Your agent needs a budget"
date: "2026-05-03"
lastEdited: "2026-05-02T05:52:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Agents","OpenAI","Anthropic","Safety"]
---

If you're building with AI agents, one question matters more than which model you pick or how clever your prompts are: what happens when something goes wrong at 3am and nobody's watching?
For most teams today, nothing. The agent keeps running. The API meter keeps spinning. By morning you're staring at a bill that makes your stomach drop. The scariest risk in AI isn't sentience. It's a loop that burns \$400 in API calls before anyone notices.
Every serious agent deployment needs a budget. Not a dashboard you check on Monday mornings, and not a soft warning that gets lost in a Slack channel. A hard limit. A kill switch. A line that says "this far and no further."
## The runaway loop problem
Runaway agent costs are happening right now, to teams of every size.
On Reddit's r/n8n, agency owners describe a recurring nightmare: an AI agent stuck in a logic loop burns through a client's entire API budget overnight. One user compared it to giving every engineer an uncapped corporate card and hoping for the best. Another, on r/AI_Agents, built an open-source tool just to catch agent loops before they drain budgets, with cost estimation and root cause analysis, because people were hitting the problem daily.
A developer who gave an AI agent \$100 and told it to make money found that API costs killed the experiment before the agent produced anything of value. The unit economics didn't work without constraints. An infrastructure engineer on LinkedIn laid out the maths: a single AI agent hitting an API can burn over \$300 per day, roughly \$100K per year, per agent. At most companies, nobody's watching the meter yet.
We've seen this before with cloud. One engineer got a \$2,700 AWS bill because a 13GB disk image was being re-served through a CDN that couldn't cache it. Another team's database quietly ran up \$10,000 a month before anyone noticed. A developer learning AWS got an unexpected bill just from experimenting. Same pattern every time: variable costs, no hard limits, silent failures that compound overnight.
The difference with agents is speed. A misconfigured EC2 instance drains money over days or weeks. A runaway agent loop can do it in minutes.
## The three budgets every agent needs
A single number is too simple. There are three separate budgets, and you need all of them.
### Token budget (per run)
The most granular control. Every agent run should have a ceiling on total tokens, input and output. That stops one confused run from spiralling into an endless chain of reasoning. If an agent hits its ceiling mid-task, it should stop gracefully, log what happened and flag it for review.
`tokencap`, an open-source Python library, wraps your OpenAI or Anthropic client with a hard token limit. When the budget runs out, it can warn, drop to a cheaper model, or block the next call outright, with no external infrastructure.
### Dollar budget (per day)
Token budgets protect individual runs. Dollar budgets protect your wallet over time. Set a daily or monthly spending cap for each agent and enforce it at the platform layer.
One engineering team shared their setup on Reddit: a \$10 daily cap for a customer support agent and \$3 for an overnight research agent. If the support agent hits \$10 by 4pm, it stops and the team gets notified. If the research agent gets stuck in a loop at 2am, the damage stops at \$3, not \$400. Simple, effective, boring in the best way.
OpenAI and Anthropic both offer usage limits at the organisation level. Anthropic enforces spend limits as a maximum monthly cost, with rate limits on top measured in requests per minute, tokens per minute and tokens per day. OpenAI has similar controls in its dashboard. Provider-level limits alone aren't enough, though. By the time they kick in, you may already have blown well past what you meant to spend on one agent or task.
### Action budget (max tool calls)
This one gets overlooked. An agent can stay inside its token and dollar budgets and still do real damage with an unbounded number of tool calls, especially when those tools touch external systems. Put a hard limit on how many tools an agent can invoke per session.
It matters most for agents with write access. An agent that can send emails, create records or make purchases needs a strict cap on how many of those actions it can take per run. The model isn't malicious, but a confused model with unlimited actions looks exactly like a malicious one.
## Why soft limits don't work
Agents are optimistic by default. They don't check Slack for warnings. They don't pause when costs climb. They do what their instructions say, as many times as it takes, until something external stops them.
Soft limits, the kind that email you at 50% of your monthly budget, help humans watching dashboards. They do nothing for autonomous processes running at 2am. By the time someone reads the alert and acts, the damage is done.
The Deloitte Insights team put it well: organisations need to manage AI as an economic system driven by unpredictable, token-based costs, which takes disciplined infrastructure choices and governance. Alerts are governance. Hard caps are infrastructure. You need both, but the cap is what prevents the disaster.
## Hard caps as a design philosophy
Budgets are about more than saving money. They come from a broader engineering idea: bounded execution.
Least privilege, a cornerstone of security engineering, applies directly to AI agents. An agent should have only the permissions it needs, only the budget it requires and only the runtime it deserves. As BeyondTrust's security researchers note, AI agents run under the identity of the user who launched them. The operating system can't tell commands issued by a human from those generated by an AI tool. If the user has the privilege to do something, so does the agent.
So every over-provisioned agent is a liability. It won't go rogue on purpose, but the blast radius of a mistake scales with the permissions and budget it has. A compromised or confused agent with no budget limit is an open wallet.
Bounded execution means building three constraints in from day one:
- **Least-privilege permissions**: the agent can only access what it needs
- **Hard budget caps**: the agent can only spend what you've authorised
- **Human checkpoints**: for high-stakes actions, a human approves before the agent continues
AWS's Well-Architected Framework for generative AI explicitly recommends least privilege access and permission boundaries for agentic workflows, and rates the risk "high" if you skip it. The same logic applies to budgets.
## The irony nobody talks about
Companies spend weeks fine-tuning prompts, comparing models across benchmarks and arguing over GPT-5 versus Claude Opus. They A/B test system messages and build elaborate evaluation harnesses.
Then they deploy the agent with no spending cap.
That's obsessing over engine specs and forgetting the brakes. The engineering effort is real, but it's aimed at the wrong risk. A badly tuned prompt wastes a few dollars. An unbudgeted agent loop can waste thousands.
The fix isn't even hard. Usually it's one configuration change, a number in a dashboard, a line of code. Teams skip it because budgets feel like operations, and operations feel less exciting than building. Operational maturity is what separates a demo from a product.
## How to implement budget controls today
You don't need a custom platform to start enforcing budgets. Current tools are enough:
**At the provider level**, OpenAI and Anthropic both let you set spending limits. Anthropic uses tiered spend caps that need pre-authorisation to raise, with rate limits that vary by model. OpenAI has organisation-level usage limits in its dashboard. Treat these as your outermost safety net.
**At the application level**, libraries like `tokencap` enforce per-session token budgets with zero infrastructure. Wrap your API client, set a limit, and the library warns, degrades or blocks as you configure. It works with LangChain, CrewAI, AutoGen and other agent frameworks.
**At the orchestration level**, if you run multiple agents or serve multiple clients, add a gateway that tracks spend per agent, per tenant and per time window. Several teams have built what one developer called a "sober manager" layer: a gateway between the agent and the API that enforces limits and kills authority the second a rule is broken.
**At the monitoring level**, set alerts at 50% and 80% of budget. They won't stop a runaway agent, but they help you catch trends before they become emergencies. Pair them with hard caps that pause processing automatically at 100%.
```mermaid
flowchart LR
  A["Agent call"] --> T["tokencap: per-run token limit"]
  T --> G["Gateway: per-agent daily cap"]
  G --> P["Provider: org spend limit"]
  P --> API["Model API"]
  M["Alerts at 50% and 80%"] -.-> G
```
Teams running agents in production say spending caps belong at the platform layer, not the infrastructure layer and not the application layer. One setting per agent. Daily cap. Monthly cap. Done. The platform enforces it, and the agent can't go over even if the code has a bug.
## The security angle
Budgets are a security control as well as a cost control.
Prompt injection, where malicious input tricks an agent into doing something unintended, is a real and growing threat. Anthropic's research on trustworthy agents points out that agents act with less human oversight, which leaves more room for unintended consequences and makes them targets for attacks that try to trick models into costly actions.
A compromised agent with no budget limit is a security incident waiting to happen. An attacker who can steer an agent's behaviour effectively has access to whatever resources that agent can consume. Budget caps limit the blast radius of any compromise.
That's why the security community increasingly lumps agent budgets in with least-privilege access. Sonrai Security argues that if an agent lacks permission to take an action, the sophistication of the attack doesn't matter. Same with budgets: if an agent can only spend \$5 per day, the damage from any compromise is capped at \$5.
## The minimum viable budget
If you're deploying AI agents, here's the minimum:
1. **Set a token limit per run.** Every agent execution needs a ceiling. Use your framework's built-in limits or a library like `tokencap`.
2. **Set a dollar limit per day.** Use provider-level controls as the outer boundary and application-level controls for per-agent detail.
3. **Set an action limit per session.** Cap tool calls, especially for agents with write access to external systems.
4. **Make limits hard, not soft.** Alerts are nice. Automatic shutoffs are necessary.
5. **Log everything.** When a budget is hit, you need to know why. A legitimate spike in usage, or a bug? The logs tell you.
6. **Review and adjust.** Budgets aren't set-and-forget. As your agents' workloads change, so should the budgets.
None of this is glamorous. It won't make your demo more impressive or your pitch deck more exciting. It will stop your agents from becoming your most expensive, least supervised employees.
The best time to set a budget was before you deployed your first agent. The second-best time is now.
## References
1. Deloitte Insights, "AI tokens: How to navigate AI's new spend dynamics" [https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-tokens-how-to-navigate-spend-dynamics.html](https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-tokens-how-to-navigate-spend-dynamics.html)
2. Anthropic, "Trustworthy agents in practice" [https://www.anthropic.com/research/trustworthy-agents](https://www.anthropic.com/research/trustworthy-agents)
3. Anthropic, "Rate limits" documentation [https://platform.claude.com/docs/en/api/rate-limits](https://platform.claude.com/docs/en/api/rate-limits)
4. OpenAI, "Guardrails and human review" [https://developers.openai.com/api/docs/guides/agents/guardrails-approvals](https://developers.openai.com/api/docs/guides/agents/guardrails-approvals)
5. AWS Well-Architected Framework, "Implement least privilege access and permissions boundaries for agentic workflows" [https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/gensec05-bp01.html](https://docs.aws.amazon.com/wellarchitected/latest/generative-ai-lens/gensec05-bp01.html)
6. BeyondTrust, "AI Agent Identity Governance: Why Least Privilege is the Non-Negotiable Security Control" [https://www.beyondtrust.com/blog/entry/ai-agent-identity-governance-least-privilege](https://www.beyondtrust.com/blog/entry/ai-agent-identity-governance-least-privilege)
7. Sonrai Security, "Why AI Agents Need Least Privilege Too, and How to Enforce It Automatically" [https://sonraisecurity.com/blog/why-ai-agents-need-least-privilege-too-and-how-to-enforce-it-automatically/](https://sonraisecurity.com/blog/why-ai-agents-need-least-privilege-too-and-how-to-enforce-it-automatically/)
8. pykul/tokencap, "Token budget enforcement for AI agents" [https://github.com/pykul/tokencap](https://github.com/pykul/tokencap)
9. Chris Short, "The AWS bill heard around the world" [https://chrisshort.net/the-aws-bill-heard-around-the-world/](https://chrisshort.net/the-aws-bill-heard-around-the-world/)
10. Stevens Institute of Technology, "The Hidden Economics of AI Agents: Managing Token Costs and Latency Trade-offs" [https://online.stevens.edu/blog/hidden-economics-ai-agents-token-costs-latency/](https://online.stevens.edu/blog/hidden-economics-ai-agents-token-costs-latency/)
