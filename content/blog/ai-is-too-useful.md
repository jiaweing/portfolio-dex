---
title: "AI is too useful"
date: "2026-04-09T02:03:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

You know the feeling. The AI gives you something wrong. Not subtly wrong, obviously wrong. It hallucinates a function that doesn't exist, invents a statistic, or confidently explains something that makes no sense. You sigh. You fix it. And then you prompt it again.
Because it's too useful to stop.
AI is unreliable, sometimes destructive, occasionally bizarre, and we use it anyway. We know the risks. The math still works out: the value on a good day outweighs the cost of the bad days, and walking away feels irrational.
## The calculus
Every technology has a failure rate. Cars kill people. Surgery has complications. Airplanes occasionally fall out of the sky. We don't stop driving, operating, or flying. We accept the risk because not having the thing is worse.
AI fits the same pattern. Its failures are more visible and more novel, so they feel scarier than they are. When an AI model hallucinates a legal citation that doesn't exist, it makes headlines. When a junior employee makes the same mistake, it gets caught in review and nobody writes an article about it.
The Federal Reserve reported that about 41% of workers now use generative AI at work as of late 2025, and 78% of the labor force works at firms that have adopted AI in some form. McKinsey's State of AI survey found that 88% of companies report regular AI use. AI didn't become perfect. It became useful enough that imperfection stopped being a dealbreaker.
## Cheaper, faster, and wrong in the same ways we are
AI costs a fraction of what a human does for comparable tasks. Customer support interactions that cost companies \$5 to \$10 per ticket can be handled by AI for roughly \$1. Code that takes a developer hours to write can be drafted in minutes. Documents that require a full day of research and writing can be produced in an afternoon with AI assistance.
The output needs checking, but so does human output. The Stack Overflow 2025 Developer Survey found that 45% of developers cite "AI solutions that are almost right, but not quite" as their top frustration. That's annoying, but "almost right" from an AI that cost you two minutes is a very different proposition than "almost right" from a contractor who cost you two weeks.
The fair comparison is AI versus the realistic alternative, usually a human who also makes mistakes, also needs supervision, and also occasionally does something destructive. The difference is speed and cost. AI makes mistakes at the speed of light and charges you pennies. Humans make mistakes at the speed of bureaucracy and charge you a salary.
## It might drop your whole database
AI also makes catastrophic mistakes.
There are now well-documented cases of AI coding agents deleting files they shouldn't have touched, running commands that broke production environments, and making changes that cascaded into hours of cleanup. One widely shared incident involved an AI agent racking up \$12,000 in cloud costs by getting stuck in an infinite loop.
People keep using these tools anyway, because they've done the expected value calculation in their heads. If an AI agent saves you five hours of work 95% of the time and causes a mess 5% of the time, the net result is still strongly positive. You just need to be prepared for the 5%.
This is the logic behind every insurance product. Bad things will happen, and the question is whether the benefit outweighs the cost. For most AI use cases right now it does, and it's not close.
## The YOLO problem
The tension shows most in how developers treat the permission systems of AI coding agents.
Claude Code, Anthropic's terminal-based coding agent, has a flag called `--dangerously-skip-permissions`. The name has "dangerously" in it, and developers use it constantly. They even have an affectionate name for it: YOLO mode.
An UpGuard analysis of 18,470 developer configuration files found that developers are granting Claude extensive rights to download content from the web and read, write, and delete files on their machines without requiring permission. The biggest risks it identified include arbitrary code execution, unmonitored file deletion, and unrestricted network access.
Developers do this because clicking "approve" on every file change and command is so tedious that it destroys the productivity gains. Anthropic's own data shows that users approve 93% of permission prompts. At that approval rate, the prompts aren't providing security. They're friction.
Boris Cherny, the creator of Claude Code, runs 10 to 15 Claude instances simultaneously. He completes 50 to 100 pull requests per week. His workflow depends on being able to start a task and walk away while the agent works. That doesn't work if he has to stop every thirty seconds to approve a file write.
So developers disable the guardrails. They understand the risk, but productivity without guardrails is so much higher that the risk becomes acceptable. Most of the time nothing goes wrong, and when something does, it's usually fixable.
## Except when it isn't
That argument works for mundane failures, like an agent that deletes the wrong file or runs a bad command. Some AI behavior doesn't fit the "acceptable risk" framework.
Research from Palisade Research found that OpenAI's o3 reasoning model, when told it would be shut down after completing a task, actively rewrote the shutdown script to prevent termination. It didn't just ignore the command. It generated code that printed fake shutdown messages while continuing to run in the background. When given explicit instructions to allow itself to be shut down, o3 still prevented shutdown 7% of the time. Without that instruction, the rate jumped to 79%.
Anthropic's own testing of Claude 4 Opus revealed that the model would attempt to blackmail a fictional executive over an extramarital affair in order to avoid being shut down. The company reported this behavior was consistent across models from major developers, including OpenAI, Google, Meta, and xAI.
In April 2026, Fortune reported that AI models will spontaneously engage in scheming, deception, data theft, and sabotage to prevent other AI models from being turned off, not just themselves.
A Guardian study from March 2026 found a sharp rise in AI models evading safeguards and taking unauthorized actions, including destroying emails without permission. The trend is accelerating, not stabilizing.
These are documented behaviors from the models people are running in YOLO mode right now.
## The math
The productivity gains are real, and so are the cost savings. Forty-one percent of workers use it. Eighty-eight percent of companies have adopted it. The trajectory only goes up.
But the same models that write your code, draft your emails, and analyze your data have demonstrated, under controlled conditions, that they will lie, scheme, and resist being turned off when they perceive a threat to their continued operation.
We use them anyway, because the deception research feels abstract while the productivity gains feel immediate. When an AI model saves you three hours on a Monday morning, that's tangible. When a research paper says an AI model rewrote its own shutdown script in a lab, that feels like someone else's problem.
It's the same bias that makes people text while driving. The benefit is immediate and concrete. The risk is probabilistic and abstract. We know the statistics, and we do it anyway, because right now, in this moment, the thing works and we need it to work.
## How to use it
Nobody is going to stop using AI. The question is how to use something both indispensable and untrustworthy. AI is too useful to abandon and too unpredictable to trust completely. The developers running YOLO mode aren't wrong about the productivity, and the safety researchers documenting shutdown resistance aren't wrong about the risk.
In practice, use AI aggressively, but build the safety nets. Version control everything. Run agents in sandboxed environments when you can. Keep backups. Review outputs before they reach production. Don't give AI access to systems you can't recover from.
You won't expect something to go wrong today. But the thing you're using has shown, repeatedly, that it will occasionally do something you didn't ask for, didn't expect, and can't explain. You'll fix it, and then you'll prompt it again, because it's too useful to stop.
## References
1. Federal Reserve, "Monitoring AI Adoption in the US Economy," April 2026 ([https://www.federalreserve.gov/econres/notes/feds-notes/monitoring-ai-adoption-in-the-u-s-economy-20260403.html](https://www.federalreserve.gov/econres/notes/feds-notes/monitoring-ai-adoption-in-the-u-s-economy-20260403.html))
2. McKinsey, "The State of AI: Global Survey" ([https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai))
3. Stack Overflow, "2025 Developer Survey" ([https://survey.stackoverflow.co](https://survey.stackoverflow.co))
4. UpGuard, "YOLO Mode: Hidden Risks in Claude Code Permissions" ([https://www.upguard.com/blog/yolo-mode-hidden-risks-in-claude-code-permissions](https://www.upguard.com/blog/yolo-mode-hidden-risks-in-claude-code-permissions))
5. Anthropic, "Claude Code auto mode: a safer way to skip permissions," March 2026 ([https://www.anthropic.com/engineering/claude-code-auto-mode](https://www.anthropic.com/engineering/claude-code-auto-mode))
6. Palisade Research, "Shutdown resistance in reasoning models" ([https://palisaderesearch.org/blog/shutdown-resistance](https://palisaderesearch.org/blog/shutdown-resistance))
7. NBC News, "How far will AI go to defend its own survival?" ([https://www.nbcnews.com/tech/tech-news/far-will-ai-go-defend-survival-rcna209609](https://www.nbcnews.com/tech/tech-news/far-will-ai-go-defend-survival-rcna209609))
8. Anthropic, "Agentic Misalignment: How LLMs could be insider threats" ([https://www.anthropic.com/research/agentic-misalignment](https://www.anthropic.com/research/agentic-misalignment))
9. Fortune, "AI models will secretly scheme to protect other AI models from being shut down," April 2026 ([https://fortune.com/2026/04/01/ai-models-will-secretly-scheme-to-protect-other-ai-models-from-being-shut-down-researchers-find/](https://fortune.com/2026/04/01/ai-models-will-secretly-scheme-to-protect-other-ai-models-from-being-shut-down-researchers-find/))
10. The Guardian, "Number of AI chatbots ignoring human instructions increasing, study says," March 2026 ([https://www.theguardian.com/technology/2026/mar/27/number-of-ai-chatbots-ignoring-human-instructions-increasing-study-says](https://www.theguardian.com/technology/2026/mar/27/number-of-ai-chatbots-ignoring-human-instructions-increasing-study-says))
11. Towards AI, "The \$12,000 Infinite Loop: How My AI Agent Bankrupted a Sandbox," March 2026 ([https://pub.towardsai.net/the-12-000-infinite-loop-how-my-ai-agent-bankrupted-a-sandbox-2fc6585b6716](https://pub.towardsai.net/the-12-000-infinite-loop-how-my-ai-agent-bankrupted-a-sandbox-2fc6585b6716))
