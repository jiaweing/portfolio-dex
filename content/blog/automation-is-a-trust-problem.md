---
title: "Automation is a trust problem"
date: "2026-03-24"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

We have the technology to automate most knowledge work end to end. What we don't have is the willingness to take our hands off the wheel.
Every week there's another demo of an AI agent running a complex workflow on its own: drafting documents, triaging support tickets, managing whole pipelines. The technology is real. Yet McKinsey says only about 10% of enterprise functions have AI agents in production. Nearly two-thirds of organizations haven't started scaling AI across the business, even though 62% are experimenting with agents. Gartner estimates fewer than 5% of enterprise apps had task-specific agents in 2025.
Capability isn't holding this back. Neither is cost or tooling. Trust is.
## The trust gap
Trust is the invisible layer between "this works in a demo" and "I'll let this run unsupervised on production data." It's why a team can watch an agent nail a task ten times and still insist on reviewing the eleventh.
That's not irrational. An agent's behaviour at the edges is hard to predict, which isn't true of traditional software. A script either runs or throws an error. An agent can confidently act on bad data and quietly drift off course without a single exception.
Trust in automation is also organizational, cultural and personal. A manager who signs off on an agent-written report is putting their reputation on it. An engineer who lets an agent deploy code is taking responsibility for whatever happens next. You can't ship trust as a feature. You build it, like a relationship.
## The trust stack
I find it useful to split trust into three layers. Each one has to be earned separately.
**Trust in correctness.** Will the agent get the right answer? This is the obvious layer and the one the industry spends the most time on. Model quality, fine-tuning, retrieval-augmented generation all improve correctness. But correctness isn't enough, because even a 99% accurate system will eventually give you a confident, plausible wrong answer.
**Trust in scope.** Will the agent stay in its lane? This is where a lot of deployments break. An agent told to summarize customer feedback might decide to draft a reply. One told to organize files might rebuild an entire folder structure. The agent is doing more than you asked, and that can hurt as much as doing the wrong thing.
**Trust in recovery.** What happens when it fails? This might be the most important layer and the most ignored. When an agent makes a mistake, can you spot it? Undo it? Understand why it happened? Systems that fail gracefully earn trust faster than systems that never seem to fail, because the second kind just hasn't had its failures found yet.
## The automation tax
Anyone who has tried to automate knowledge work knows this one: the time you save on the task, you spend checking the output.
Workday's 2025 research put a number on it. Its survey of 3,200 workers and leaders found 37% of the time employees saved with AI tools went to what it called "rework": correcting, clarifying or rewriting AI-generated content. For every 10 hours gained, nearly 4 went to quality control.
That's the automation tax. Researchers at UC Berkeley found AI tools don't just fail to reduce work. They can make it more intense. Harvard Business Review reported the same thing: instead of freeing people for higher-value work, AI often adds new layers of review and oversight that weren't there before.
Most productivity metrics can't see it. The dashboard says "task completed by AI in 2 minutes." It doesn't show the 15 minutes someone spent reading the output, doubting three paragraphs, fixing a subtle error, and wondering if they missed another. When checking takes longer than doing, the automation isn't saving time. It's moving the effort around and adding anxiety.
## Security as a trust accelerator
If trust is the bottleneck, the most underrated fix is better security architecture, not a better model. Security usually gets framed as the thing that slows you down. For AI agents, security infrastructure is what makes trust possible.
**Least-privilege permissions** mean the agent can only reach what the current task needs. That's trust in scope, handled directly. Once you know an agent literally can't touch your production database, you stop worrying that it will. Any mistake stays small enough to manage.
**Kill switches** cover trust in recovery. If something goes wrong, you stop the agent immediately. That's a psychological safety net as much as a technical one. Knowing you can pull the plug makes you more willing to switch it on.
**Audit trails** cover all three layers at once. You can check correctness after the fact, confirm the agent stayed in scope, and reconstruct what happened when things go sideways. As Palo Alto Networks and others have stressed, treating AI agents as privileged users with full identity management and logging isn't overhead. It's what makes autonomous operation workable.
The organizations deploying agents most aggressively aren't the ones with the highest risk tolerance. They're the ones with the tightest guardrails.
## More checkpoints, not fewer
The fastest way to fully autonomous agents is through more human checkpoints, not fewer.
I run 13 agents in my Notion workspace. They do everything from drafting blog posts to organizing research to maintaining databases. Some run completely unsupervised now. None started that way.
Every agent began with training wheels. The first version of each needed me to review every output before it took effect. I'd read the results, fix the mistakes, and note the patterns. As the error rate dropped and the scope stayed predictable, I loosened up. One checkpoint removed here, one approval step skipped there. Trust was earned bit by bit, not handed over upfront.
That's how trust works between people too. You don't give a new hire the keys to production on day one. You start small, check the work, widen the scope, and back off as confidence grows. Same model for agents. Organizations that try to skip it almost always end up back on manual processes after the first serious incident.
This post was drafted by one of those agents. The pipeline runs on autopilot: a new page gets created with a topic, the agent researches it, writes a draft and sets the metadata. I trust it enough to let it run. That trust took weeks, one successful run at a time.
## Designing for trust
People who hold back on automation aren't too cautious or too slow. If they don't trust your automated system, the system has a design flaw. Maybe it isn't transparent. Maybe its failure modes are opaque. Maybe there's no undo button. Those are solvable engineering and UX problems.
The organizations that lead the next phase of AI adoption won't be the ones with the most powerful models. They'll be the ones that made automation trustworthy: transparency, gradual autonomy, tight permissions, clear audit trails and graceful failure.
## References
1. McKinsey & Company, "The State of AI: Global Survey 2025" ([https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai))
2. Forbes, "10% Of Enterprise Functions Use AI Agents, McKinsey Finds" ([https://www.forbes.com/sites/josipamajic/2026/03/22/10-of-enterprise-functions-use-ai-agents-mckinsey-finds/](https://www.forbes.com/sites/josipamajic/2026/03/22/10-of-enterprise-functions-use-ai-agents-mckinsey-finds/))
3. Gartner, "Gartner Predicts 40% of Enterprise Apps Will Feature Task-Specific AI Agents by 2026" ([https://www.gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025](https://www.gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025))
4. Workday & Hanover Research, "The AI Tax on Productivity" ([https://www.cfo.com/news/almost-half-of-time-saved-using-ai-is-spent-correcting-outputs-cfo-ai-use-errors-workday-report-/810018/](https://www.cfo.com/news/almost-half-of-time-saved-using-ai-is-spent-correcting-outputs-cfo-ai-use-errors-workday-report-/810018/))
5. UC Berkeley Haas School of Business, "AI Promised to Free Up Workers' Time. Researchers Found the Opposite" ([https://newsroom.haas.berkeley.edu/ai-promised-to-free-up-workers-time-uc-berkeley-haas-researchers-found-the-opposite/](https://newsroom.haas.berkeley.edu/ai-promised-to-free-up-workers-time-uc-berkeley-haas-researchers-found-the-opposite/))
6. Harvard Business Review, "AI Doesn't Reduce Work, It Intensifies It" ([https://hbr.org/2026/02/ai-doesnt-reduce-work-it-intensifies-it](https://hbr.org/2026/02/ai-doesnt-reduce-work-it-intensifies-it))
7. Georgetown CSET, "AI Safety and Automation Bias" ([https://cset.georgetown.edu/publication/ai-safety-and-automation-bias/](https://cset.georgetown.edu/publication/ai-safety-and-automation-bias/))
8. Forbes, "Automation Bias: What It Is And How To Overcome It" ([https://www.forbes.com/sites/brycehoffman/2024/03/10/automation-bias-what-it-is-and-how-to-overcome-it/](https://www.forbes.com/sites/brycehoffman/2024/03/10/automation-bias-what-it-is-and-how-to-overcome-it/))
9. Palo Alto Networks, "The Kill Switch for AI Agents" ([https://www.paloaltonetworks.com/resources/podcasts/threat-vector-the-kill-switch-for-ai-agents](https://www.paloaltonetworks.com/resources/podcasts/threat-vector-the-kill-switch-for-ai-agents))
10. Varonis, "Why Least Privilege Is Critical for AI Security" ([https://www.varonis.com/blog/why-polp-is-critical-for-ai-security](https://www.varonis.com/blog/why-polp-is-critical-for-ai-security))
