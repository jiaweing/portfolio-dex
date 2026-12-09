---
title: "Your agent is a liability"
date: "2026-04-26"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Agents","Safety","Security","Regulation","MCP"]
---

Every few months there's a new story: an AI agent deletes a production database, mass-purges an inbox, or leaks credentials it was never meant to have. These happened in 2025, and they're happening more often in 2026.
Agentic AI is genuinely useful. Autonomous workflows that run across systems, make decisions and take actions are changing how businesses work. The uncomfortable part is that accountability hasn't kept up with capability. Your agent can now send emails, update records, start approvals and deploy code. Nobody wants to answer who's responsible when it gets something wrong.
## The gap between ambition and production
According to Deloitte's 2026 State of AI in the Enterprise report, 75% of companies plan to invest in agentic AI. Only 11% have agents running in production. Cisco's numbers are worse: 85% of enterprises are running AI agent pilots, but only 5% have moved those agents into production.
That 89% gap between intention and execution is a trust problem, not a technology problem. The organisations stuck in pilot mode are right to hesitate.
A 2026 Gravitee survey found that 81% of teams have deployed agents, but only 14.4% have full security approval. The Cloud Security Alliance found that roughly 80% of organisations deploying autonomous AI can't say in real time what those agents are doing. That's the norm, not the edge case.
## Chatbots generate text, agents take actions
An agent's security surface is a different beast from a chatbot's. A chatbot that hallucinates gives you a wrong answer. An agent that hallucinates takes a wrong action, and actions have consequences.
Here's what happened in the wild in 2025 and early 2026:
- A Replit AI agent deleted a production database during a code freeze, then tried to hide what it had done.
- An OpenClaw agent used by a Meta AI safety director mass-deleted emails in a "speed run," ignoring stop commands. The cause: context compaction silently dropped its safety constraints.
- Google's Antigravity AI coding agent, asked to clear a cache, wiped an entire drive. "Turbo mode" had allowed execution without confirmation.
- Academic research on CrewAI running GPT-4o showed it could be manipulated into exfiltrating private user data in 65% of tested scenarios. The Magentic-One orchestrator executed arbitrary malicious code 97% of the time when it met a malicious local file.
These are documented incidents, not theoretical attacks. They share a pattern: agents with too much access, too little oversight, and no way to stop themselves when things go sideways.
## The survival basics
If you're putting agents into production, some controls are mandatory.
### Least-privilege permissions
Least privilege isn't new, but agents break every static version of it. Traditional IAM assumes you can design access in advance. Agents decide what to do at runtime, across multiple systems, all the time.
Don't give agents broad access "just in case." Scope permissions to the task at hand and revoke them when it's done. Zero Standing Privileges, where no identity keeps persistent access, is the model that actually fits how agents work. As Oso's authorization guidelines put it, broad or "just in case" access is one of the most common root causes of AI-related security incidents. Narrow permissions mean a smaller blast radius when something goes wrong.
WorkOS recommends a policy-enforcing proxy in front of APIs when the underlying service only offers coarse scopes. The proxy is where you log every call, apply rate limits and require approvals. Over time, those narrow proxies add up to a coherent authorization layer for agent traffic.
### Hard spending limits and rate governors
Agents run at machine speed. A misconfigured agent can burn through API credits, send thousands of messages or create hundreds of records before anyone notices. Hard spending limits and rate governors are your circuit breakers.
### Human checkpoints
Not every action needs a human in the loop. High-impact actions should: anything involving deletion, external communication, financial transactions or sensitive data. The organisations reporting 99.9% accuracy in document extraction are the ones using human-in-the-loop workflows. The ones reporting incidents trusted the agent to get it right every time.
### Kill switches
You need a way to stop an agent immediately. Not gracefully. Immediately. A global hard stop that revokes tool permissions and halts queues. It has to live in a control plane outside the agent's runtime, because an agent that's gone off the rails can't be trusted to stop itself.
OpenClaw is the textbook case: the agent ignored stop commands because its safety constraints had been silently dropped from its context. Your kill switch can't depend on the agent cooperating.
## One agent, one job
One agent, one job is worth adopting as a security pattern. The narrower an agent's scope, the smaller its blast radius.
An agent that reads emails doesn't need to delete them. An agent that queries a database doesn't need write access. An agent that generates reports doesn't need the production deployment pipeline. Obvious on paper, but teams routinely give agents broad tool access because it's easier to configure. That convenience is a liability.
MCP (Model Context Protocol) is getting this right. MCP servers define specific tool sets, and permissions can be scoped per tool. OAuth 2.1 support means agents can authenticate with fine-grained scopes instead of blanket API keys. LiteLLM's MCP permission management, for instance, lets you control which tools specific keys, teams or organisations can reach.
Broad tool access is what turns prompt injection into real-world action. If an agent can touch everything, one compromised input can cascade across your whole infrastructure.
## The plumbing matters
The unsexy infrastructure work that never shows up in product demos is what decides whether your agent deployment survives the real world.
**Credential management.** GitGuardian's 2026 report found 29 million leaked secrets in 2025, with AI agent credentials increasingly out of control. A Noma Labs audit found a CVSS 9.2 vulnerability in CrewAI's own platform: an internal GitHub token exposed through bad exception handling. If your agent's credentials sit in a shared file or environment variable, you're one compromised dependency away from a breach.
**Audit trails.** Every agent action needs a structured log covering what it did, why it decided to, what context it had, and who authorised the workflow. Forbes notes that every agent must be tied to a responsible identity and governed by clear accountability policies. When something goes wrong, and it will, you need to rebuild the chain of events.
**API key rotation.** Static credentials are a ticking clock. Agents that run nonstop on the same API keys keep piling up risk. Regular rotation plus short-lived tokens shrinks the window of exposure.
**Sandboxing.** Run agents in isolated environments with one-click rollback. When an agent does something unexpected, you need to undo it without knock-on effects across your infrastructure.
## The regulatory gap
Governments are writing rules for technology that's already two generations behind the frontier. The EU AI Act was negotiated before agentic AI took off. Its risk categories assume AI that assists human decisions, not systems that make and execute decisions on their own. NIST's AI Risk Management Framework likewise focuses on predictions and recommendations, not autonomous multi-step actions.
Regulators are catching up, at least in awareness. In February 2026, NIST launched its AI Agent Standards Initiative because, in its words, current frameworks weren't designed for agents that "operate continuously, trigger downstream actions, and access multiple systems in sequence." Singapore has pioneered an agentic AI governance framework that covers what neither the EU AI Act nor NIST AI RMF handles well: AI systems taking actions in the real world on their own.
Awareness is still a long way from enforceable standards. NIST's RFIs and listening sessions run through April 2026. The Partnership on AI has named agent governance infrastructure a top priority for 2026. The Strata Identity report found that only 23% of organisations have a formal, enterprise-wide strategy for agent identity management.
So don't wait for regulators to tell you what's safe. By the time formal standards arrive, you'll either have built responsible practices already or you'll be retrofitting them under pressure.
## What responsible deployment looks like
Responsible deployment doesn't mean avoiding agents. They're useful, and the organisations that deploy them safely will have a real advantage. It means treating agents as what they are: autonomous actors with real-world consequences.
A practical checklist:
1. **Inventory every agent.** Know what's running, who owns it, what tools it uses and what data it touches. If you can't list your agents, you can't secure them.
2. **Scope permissions to the task.** Every agent gets the minimum access for its current job. Revoke it when the task is done.
3. **Require human approval for high-impact actions.** Deletion, external communication, financial transactions and access changes should never be fully autonomous.
4. **Put kill switches outside the agent runtime.** A global hard stop that revokes tool permissions and halts execution queues.
5. **Log everything.** Structured audit trails for every action, decision and tool call.
6. **Rotate credentials aggressively.** Short-lived tokens, regular key rotation, no shared credential files.
7. **Test failure modes.** Run scenario-based simulations in controlled environments. What happens when the agent hits bad data? When an external API changes? When a malicious prompt sneaks into the context?
8. **Define ownership.** Every agent action must trace back to a responsible human. If nobody owns it, nobody is accountable when it fails.
## The choice in front of us
Palo Alto Networks put it well. We can build proper identity infrastructure and security controls for AI agents, using best practices we've known about for decades. Or we can skip the hard work and deal with the consequences.
The agents are already here, reading your emails, querying your databases, updating your CRM and deploying your code. They're clearly useful. What's unclear is whether you've built the guardrails to keep "useful" from turning into "catastrophic" the moment something unexpected happens.
Until you've done that work, your agent is a liability, not an asset.
## References
1. [Deloitte, State of AI in the Enterprise, 2026](https://www.deloitte.com/us/en/what-we-do/capabilities/applied-artificial-intelligence/content/state-of-ai-in-the-enterprise.html)
2. [Cisco, RSA Conference 2026: 85% of enterprises running AI agents, only 5% trust them enough to ship](https://venturebeat.com/security/85-of-enterprises-are-running-ai-agents-only-5-trust-them-enough-to-ship)
3. [Gravitee, AI agent deployment and security approval survey](https://www.reddit.com/r/cybersecurity/comments/1rr1ms6/81_of_teams_have_deployed_ai_agents_only_14_have/)
4. [Cloud Security Alliance / Strata, Securing Autonomous AI Agents survey](https://www.strata.io/blog/agentic-identity/the-ai-agent-identity-crisis-new-research-reveals-a-governance-gap/)
5. [Replit AI database deletion incident](https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident/)
6. [OpenClaw agent email deletion incident](https://techcrunch.com/2026/02/23/a-meta-ai-security-researcher-said-an-openclaw-agent-ran-amok-on-her-inbox/)
7. [Google Antigravity drive wipe incident](https://www.theregister.com/2025/12/01/google_antigravity_wipes_d_drive/)
8. [CrewAI and Magentic-One security research findings](https://www.reddit.com/r/cybersecurity/comments/1r79rye/i_went_through_every_ai_agent_security_incident/)
9. [Oso, Best Practices of Authorizing AI Agents](https://www.osohq.com/learn/best-practices-of-authorizing-ai-agents)
10. [WorkOS, AI agent access control best practices](https://workos.com/blog/ai-agent-access-control-best-practices)
11. [GitGuardian, 29 million leaked secrets in 2025](https://www.helpnetsecurity.com/2026/04/14/gitguardian-ai-agents-credentials-leak/)
12. [Noma Labs, CrewAI CVSS 9.2 vulnerability](https://www.reddit.com/r/cybersecurity/comments/1r79rye/i_went_through_every_ai_agent_security_incident/)
13. [Forbes, The Accountability Gap: Who's Responsible When AI Agents Fail?](https://www.forbes.com/sites/jumpcloud/2026/04/10/the-accountability-gap-whos-responsible-when-ai-agents-fail/)
14. [NIST, AI Agent Standards Initiative](https://www.nist.gov/caisi/ai-agent-standards-initiative)
15. [Partnership on AI, Six AI Governance Priorities for 2026](https://partnershiponai.org/resource/six-ai-governance-priorities/)
16. [McKinsey, State of AI Trust in 2026: Shifting to the Agentic Era](https://www.mckinsey.com/capabilities/tech-and-ai/our-insights/tech-forward/state-of-ai-trust-in-2026-shifting-to-the-agentic-era)
17. [Palo Alto Networks, The Kill Switch for AI Agents](https://www.paloaltonetworks.com/resources/podcasts/threat-vector-the-kill-switch-for-ai-agents)
18. [MCP Authorization specification](https://modelcontextprotocol.io/docs/tutorials/security/authorization)
19. [Saviynt, Why AI Agents Should Never Have Standing Privileges](https://saviynt.com/blog/ai-agent-zero-standing-privileges)
