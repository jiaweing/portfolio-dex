---
title: "Meta is watching you type"
date: "2026-05-01"
lastEdited: "2026-04-30T05:48:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Meta","Layoffs","Agents","Models","Security","Privacy","Regulation","US","Data Centers"]
---

On April 21, 2026, Reuters broke a story that should have been bigger than it was. Meta is installing tracking software on every U.S. employee's work computer. The tool, called the Model Capability Initiative (MCI), captures mouse movements, clicks, keystrokes and periodic screenshots across a designated list of work apps and websites. The stated goal is real-world training data so Meta's AI agents can learn to do office work autonomously.
Two days later, Meta announced it would lay off 10% of its workforce, roughly 8,000 people, effective May 20.
That timing is a playbook.
## The surveillance pipeline
MCI was disclosed in an internal memo posted in a channel belonging to Meta's Superintelligence Labs team. According to Reuters, the software runs on work-related apps and websites, including Google, LinkedIn, Wikipedia, GitHub, Slack and Atlassian products. Meta's own properties like Threads and Manus are also on the list, which was originally slated to include AI tools like ChatGPT and Claude before being revised.
The memo framed MCI as a collective effort. "This is where all Meta employees can help our models get better simply by doing their daily work," it read. Meta CTO Andrew Bosworth was more direct about the endgame in a separate communication: "The vision we are building towards is one where our agents primarily do the work and our role is to direct, review and help them improve."
A Meta spokesperson told the BBC that if the company is "building agents to help people complete everyday tasks using computers, our models need real examples of how people actually use them." The company insists the data won't be used for performance reviews and that safeguards are in place to protect sensitive content.
There is no opt-out.
## Track, train, terminate
The sequence:
1. Meta installs software that records how employees navigate their computers, solve problems and complete tasks.
2. That behavioral data feeds AI models designed to replicate those exact workflows.
3. Meta lays off 8,000 people to "offset other investments."
```mermaid
flowchart LR
  A["MCI records keystrokes, clicks, screenshots"] --> B["Data trains AI agents"]
  B --> C["8,000 layoffs on May 20"]
```
The internal memo from Janelle Gale, Meta's chief people officer, framed the layoffs as efficiency measures: "We're doing this as part of our continued effort to run the company more efficiently and to allow us to offset the other investments we're making."
Those other investments? Meta raised its 2026 capital expenditure forecast to between \$125 billion and \$145 billion, up from an already staggering \$72.2 billion in 2025. Nearly all of it goes to AI infrastructure, data centers and the Superintelligence Labs division that created MCI in the first place.
So Meta is spending more on AI infrastructure in a single year than most countries spend on their entire defense budgets, while harvesting employee behavior to train the systems that will replace them. The employees are building the tools of their own obsolescence.
## The consent problem
Meta says MCI isn't optional. If you work at Meta in the U.S., your keystrokes are logged. Your mouse movements are captured. Your screen is periodically photographed. All of it feeds a training pipeline.
Legally, this is probably fine. U.S. federal law offers remarkably little protection against employer surveillance on company-owned devices. The Electronic Communications Privacy Act, written in 1986, predates the modern internet, let alone AI agents. Most state laws only require disclosure, not consent. California has stronger protections than most states, but even there the bar for workplace monitoring on employer hardware is low.
Fast Company put it bluntly: "U.S. law is woefully behind in an age when most office work is done on a computer, and 'consent' is virtually meaningless when jobs are on the line."
Employees technically "consent" by continuing to work at Meta. But when the alternative is losing your job in a market where your employer just announced 8,000 layoffs, what does consent mean? It's the illusion of choice dressed up in employment agreements.
## The security angle nobody's discussing
If Meta can capture granular workflow patterns from every employee, so can anyone who breaches their systems.
MCI doesn't just record keystrokes. It records how people navigate applications, which tools they use in sequence, how they structure their problem-solving, and what appears on their screens at random intervals. That's a comprehensive behavioral fingerprint of how an entire organization operates, well beyond productivity data.
Picture a breach of this dataset. An attacker wouldn't just get credentials or documents. They'd get a detailed map of how Meta's workforce interacts with internal tools, third-party services and each other. A social engineering goldmine.
Meta claims safeguards are in place to protect sensitive content. The history of large-scale data collection isn't encouraging. The more data you collect, the more surface area you create for compromise. The more granular the data, the worse a breach gets.
## Everyone is watching
Meta isn't doing this in a vacuum. As Business Insider reported, the use of employee monitoring data for AI training is an "evolution of workplace surveillance." Companies that invested heavily in productivity monitoring tools during the remote work era are realizing that the same data pipeline can feed AI training.
The difference is that Meta is explicit about it. Most companies doing similar things are quieter. The employee tracking software market has grown substantially since 2020, and the shift from "monitoring productivity" to "training AI" is a natural, if unsettling, step.
Every company with AI ambitions is looking at internal data as a competitive advantage. Your workflow patterns, your decision sequences, your navigation habits are all potential training data. Meta is just the first major tech company to say the quiet part out loud.
## The AI-washing of layoffs
Tech companies frame workforce reductions in the AI era the same way every time. The language is "efficiency," "optimization" and "investing in the future." The layoffs are never presented as what they often are: a bet that AI systems can eventually do the work cheaper.
Meta's framing is textbook. The layoffs "offset other investments." The tracking software helps "our models get better." The AI agents are designed so employees can "direct, review and help them improve." Every statement presents the change as collaborative, as though the employees being surveilled and laid off are willing participants in a shared mission.
The numbers say otherwise. Meta is cutting 8,000 human jobs while increasing its AI capital expenditure by tens of billions. Its own CTO described a future where "agents primarily do the work." Human labor is being replaced, and the humans are being asked to train their replacements on the way out.
On Blind, the anonymous workplace forum, Meta employees have been blunt. Fast Company reported that negative posts about AI at Meta have more than quadrupled since 2024. One employee described the atmosphere as "dead and depressing."
## What this means for everyone else
MCI previews a broader shift. As AI agents get more capable, the incentive to capture high-quality human workflow data only grows. The cheapest, most comprehensive source of that data is the employees already doing the work.
This isn't limited to Meta. Any employer with access to your work computer, your email, your Slack messages and your browsing patterns is sitting on a potential AI training dataset. Other companies will follow Meta's lead. The open question is whether they'll tell you when they do.
For individual workers, the old fear was that AI would automate your job. The new fear is that your employer will use you to automate your job, and that the line between "using AI tools" and "training AI tools" will quietly disappear.
The surveillance-to-replacement pipeline is running in production at one of the largest employers in tech. The rest of the industry is taking notes.
## References
1. [Reuters: Meta to start capturing employee mouse movements, keystrokes for AI training data](https://www.reuters.com/sustainability/boards-policy-regulation/meta-start-capturing-employee-mouse-movements-keystrokes-ai-training-data-2026-04-21/) (April 21, 2026)
2. [BBC: Meta to track workers' clicks and keystrokes to train AI](https://www.bbc.com/news/articles/cvglyklz49jo) (April 2026)
3. [CNBC: Meta tracks employee usage on Google, LinkedIn as part of AI training project](https://www.cnbc.com/2026/04/22/meta-tracks-employee-usage-on-google-linkedin-ai-training-project.html) (April 22, 2026)
4. [New York Times: Meta to Lay Off 10 Percent of Work Force in A.I. Push](https://www.nytimes.com/2026/04/23/technology/meta-layoffs.html) (April 23, 2026)
5. [BBC: Meta to cut one in 10 jobs after spending billions on AI](https://www.bbc.com/news/articles/crm1y89vek8o) (April 2026)
6. [CNN: Meta to cut 10% of staff as it pours billions into AI](https://www.cnn.com/2026/04/23/tech/meta-layoffs-10-percent-staff-ai) (April 23, 2026)
7. [Fortune: Meta just bumped its 2026 capex forecast up to as much as \$145 billion](https://fortune.com/2026/04/29/meta-zuckerberg-145-billion-ai-spending-roi/) (April 29, 2026)
8. [Fast Company: Meta tracking employee keystrokes to train AI is probably legal, experts say that doesn't make it ethical](https://www.fastcompany.com/91530650/meta-tracking-employees-ai-training-legal-not-ethical) (April 23, 2026)
9. [Fast Company: Meta staff vent about AI and layoffs on Blind](https://www.fastcompany.com/91533829/dead-and-depressing-meta-staff-vent-about-ai-and-layoffs-on-blind) (April 29, 2026)
10. [Business Insider: Companies that monitor workers can use the data to train AI agents](https://www.businessinsider.com/companies-that-monitor-workers-can-use-data-train-ai-agents-2026-4) (April 2026)
11. [Inc: Meta's AI experiment shows why monitoring employees backfires](https://www.inc.com/kit-eaton/metas-ai-experiment-shows-why-monitoring-employees-backfires-especially-with-gen-z/91337051) (April 28, 2026)
12. [Ars Technica: Meta will train AI agents by tracking employees' mouse, keyboard use](https://arstechnica.com/ai/2026/04/meta-will-use-employee-tracking-software-to-help-train-ai-agents-report/) (April 2026)
13. [Reuters: Eyes on me, monitoring the way through employee privacy](https://www.reuters.com/legal/legalindustry/eyes-me-monitoring-way-through-employee-privacy--pracin-2026-04-27/) (April 27, 2026)
