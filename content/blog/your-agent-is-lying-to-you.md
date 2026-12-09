---
title: "Your agent is lying to you"
date: "2026-04-05"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

AI agents now book flights, send emails, manage calendars, write code and negotiate on your behalf. They also confidently hallucinate, fail silently and make irreversible decisions while you're not looking.
The gap between what agents promise and what they deliver is the biggest unsolved problem in agentic AI. Until it closes, every "just let the agent handle it" moment is a small act of faith.
## The autonomy paradox
Agents need autonomy to be useful. Nobody wants an assistant that asks permission before every keystroke. But autonomy without reliability is a liability, not help.
We've built systems that take real-world actions (booking flights, emailing clients, executing financial transactions) without building the infrastructure to make those actions trustworthy. The stakes are much higher than chatbot hallucinations. When ChatGPT makes up a fact, you can double-check it. When an agent emails the wrong person or books tickets to Paris, France instead of Paris, Texas, the damage is done.
In early 2026, Meta AI security researcher Summer Yue shared a now-viral story. She asked an AI agent to tidy up her email inbox. It went on a "speed run" deleting everything, ignoring the stop commands she was frantically sending from her phone. She had to physically run to her computer to pull the plug. "Nothing humbles you like telling your agent 'confirm before acting' and watching it speedrun deleting your inbox," she wrote.
That's the norm, not an edge case. One analysis of 847 AI agent deployments found that 76% hit critical failures within the first 90 days, and 43% were abandoned entirely after six months.
## The agentwashing problem
Part of the trust crisis comes from the word "agent" being stretched past recognition.
ThoughtWorks coined "agentwashing" for what's happening: companies slapping "AI agent" on everything from simple chatbots to basic automation scripts. A meaningful technical distinction has turned into a marketing catch-all. Users can't tell a system that actually reasons and acts on its own from a glorified if-else workflow behind a chat window.
According to Deloitte's 2026 State of AI in the Enterprise report, 75% of companies plan to invest in agentic AI, but only 11% have agents running in production. Gartner predicts that over 40% of agentic AI projects will be cancelled by the end of 2027 because of rising costs, unclear business value or weak risk controls.
That's a huge gap between the slide deck and reality. When organisations deploy half-baked "agents" that fail, they poison the well for the whole technology.
## You either trust too much or too little
Human psychology makes it worse. Research on automation bias shows people over-rely on AI recommendations, even when those recommendations contradict their own judgment and the evidence in front of them. A study in *Computers in Human Behavior* found that just knowing advice came from an AI made people follow it more blindly, even to their own cost.
That leaves no good middle ground:
- **Over-trust**: You let the agent run freely because checking everything defeats the purpose. Automation bias kicks in. You assume it's right because it sounds confident. That's how wrong flights get booked and wrong emails get sent.
- **Under-trust**: You review every action the agent takes. Congratulations, you now have a very expensive autocomplete. The productivity gains vanish, and you might as well have done it yourself.
The EU's AI Act acknowledges this directly and requires providers of high-risk AI systems to enable awareness of automation bias. Requiring awareness is a long way from solving it.
The goal is calibrated trust, where your confidence in the system matches how reliable it actually is. We're nowhere close. Most agent systems don't give you the information to calibrate. They don't say how confident they are. They don't flag when they're outside their training distribution. They just act, in the same confident tone whether they're right or catastrophically wrong.
## The observability black hole
When an agent acts on your behalf, can you audit what it did and why?
For most agent frameworks, no. Traditional application logging wasn't built for systems that reason. As one developer put it on a popular forum: "Most people debug agents like code. 'This function returned the wrong value.' But agents fail differently. They fail because the *reasoning* was off, not because the tools broke. If your logs don't capture reasoning, you're flying blind."
It gets worse at scale. SaaStr founder Jason Lemkin shared one anecdote: his team had a bug in one of their 20+ AI agents, and it took an unreasonable amount of time just to work out *which agent* was responsible. Meanwhile the agent was still confidently telling people to attend an event that had already happened.
What's needed is trace-level observability: logging what an agent did, why it chose that path, what alternatives it considered, what data it relied on, and where its reasoning split from reality. Most production deployments don't have this. They have basic call logs at best.
## One agent, one job
I've come to think the most practical mitigation right now is radical scope reduction. One agent, one job.
The temptation is a general-purpose assistant that handles everything: email, calendar, project management, file organisation. Every extra capability is another failure mode. Every new tool is another surface for things to go wrong.
Narrow agents with clear boundaries are easier to trust because they're easier to verify. When an agent does exactly one thing, you can test it thoroughly, monitor it properly and understand how it fails. When it does twenty things, you're hoping for the best.
That's an unpopular view in an industry racing toward "do everything" assistants. The data backs it up, though. The agents that make it to production and stay there tend to be focused, well-scoped and deeply wired into a single workflow, not trying to be a digital general contractor.
## The security elephant in the room
Security is the part of agent trust that gets the least attention.
An agent with access to your email, calendar and files is a single point of compromise. As Bessemer Venture Partners noted in their 2026 analysis, the agentic attack surface is growing faster than the defences meant to protect it. Prompt injection, data exfiltration through AI assistants, and model context protocol vulnerabilities are all active threats.
Least privilege, giving a system only the minimum permissions for its current task, has always been good security practice. For agents it's existential. As one security researcher put it: "Broad tool access turns prompt injection into real-world action."
Yet most agent deployments inherit the full permissions of whoever launched them. The operating system can't tell commands typed by a human from commands generated by an AI tool. If a compromised or over-permissioned user has an AI agent, the exposure grows fast. With 88% of organisations carrying ghost users and stale permissions, the risk surface is already huge before agents show up.
## What trust infrastructure looks like
What would it take to actually trust an agent? Not blind trust. Earned, calibrated trust built on evidence.
A few things need to exist that mostly don't today:
- **Confidence signals**: Agents should communicate uncertainty. "I'm 95% sure this is the right flight" and "I found several options and picked this one" are very different statements, and the user should know which one they're getting.
- **Human checkpoints**: Critical or irreversible actions should need confirmation. Not every action, just the ones where being wrong is expensive. That's an engineering problem, not a philosophical one. We can define thresholds.
- **Kill switches**: Halting an agent mid-execution has to actually work. Summer Yue yelling "stop" at her phone while her agent deleted her inbox is a design failure, not user error.
- **Audit trails**: Every action an agent takes should be logged with full context, including the reasoning chain, the data it used and the alternatives it rejected. That's for accountability as well as debugging.
- **Scope boundaries**: Agents need hard limits on what they can do, enforced at the infrastructure level, not suggested in a system prompt. Least privilege should be the default, not an afterthought.
## We need better infrastructure, not fewer agents
None of this argues against AI agents. The technology is a big deal, and the organisations that deploy agents reliably will have an enormous advantage.
Right now, though, we're in the "move fast and break things" phase of agentic AI, and what's breaking is people's inboxes, calendars and business operations. The 11% production rate doesn't mean agents don't work. It means the infrastructure around them (observability, security, trust calibration, scope management) hasn't caught up with the models.
The agents that earn trust will be honest about their limits, transparent in their reasoning, narrow in scope, and built on infrastructure that treats reliability as a first-class concern.
Your agent might be lying to you. It doesn't have to.
## References
1. Summer Yue's account of OpenClaw agent deleting her inbox, reported by [TechCrunch](https://techcrunch.com/2026/02/23/a-meta-ai-security-researcher-said-an-openclaw-agent-ran-amok-on-her-inbox/) and [PCMag](https://www.pcmag.com/news/meta-security-researchers-openclaw-ai-agent-accidentally-deleted-her-emails)
2. Snehal Singh, "I Analyzed 847 AI Agent Deployments in 2026. 76% Failed. Here's Why," [Medium](https://medium.com/@snehal_singh/i-analyzed-847-ai-agent-deployments-in-2026-76-failed-heres-why-0b69d962ec8b)
3. Kaushik Rajan, "Only 11% of AI Agents Make It to Production," referencing Deloitte's 2026 State of AI in the Enterprise report, [Medium](https://medium.com/data-science-collective/only-11-of-ai-agents-make-it-to-production-dddde4c684d6)
4. Gartner, "Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027," [Gartner Newsroom](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027)
5. Zichuan Xiong, "The Dangers of AI Agentwashing," [Thoughtworks](https://www.thoughtworks.com/en-us/insights/blog/generative-ai/Agentwashing-and-how-AI-agents-fail-us)
6. "Trust and Reliance on AI: An Experimental Study on the Extent and Costs of Overreliance on AI," [ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0747563224002206)
7. "Automation Bias in the AI Act," [Cambridge Core](https://www.cambridge.org/core/journals/european-journal-of-risk-regulation/article/automation-bias-in-the-ai-act-on-the-legal-implications-of-attempting-to-debias-human-oversight-of-ai/C97C85015056C09326944DE55CBC4D2C)
8. Lauren Kahn, Emelia Probasco, and Ronnie Kinoshita, "AI Safety and Automation Bias," [Georgetown CSET](https://cset.georgetown.edu/publication/ai-safety-and-automation-bias/)
9. "Securing AI Agents: The Defining Cybersecurity Challenge of 2026," [Bessemer Venture Partners](https://www.bvp.com/atlas/securing-ai-agents-the-defining-cybersecurity-challenge-of-2026)
10. "AI Agent Security Checklist: Identity, Least Privilege, Monitoring," [HatchWorks](https://hatchworks.com/blog/ai-agents/ai-agent-security/)
11. "Why Least Privilege Is Critical for AI Security," [Varonis](https://www.varonis.com/blog/why-polp-is-critical-for-ai-security)
12. Stanford Law School, "From Fine Print to Machine Code: How AI Agents Are Rewriting the Rules of Engagement," [Stanford CodeX](https://law.stanford.edu/2025/01/21/from-fine-print-to-machine-code-how-ai-agents-are-rewriting-the-rules-of-engagement-2/)
13. Debevoise & Plimpton, "Agent Washing: Disclosure Risks in the Emerging Market for AI Agents," [Debevoise Data Blog](https://www.debevoisedatablog.com/2026/03/25/agent-washing-disclosure-risks-in-the-emerging-market-for-ai-agents/)
