---
title: "The age of reliable software"
date: "2026-04-13T02:41:00.000+08:00"
lastEdited: "2026-04-29T12:50:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Testing","Documentation","Coding","LLMs","Prompt Engineering","Safety","Security","Cloud","Google","Notion"]
---

Everyone is talking about what AI can build. Hardly anyone is talking about what keeps breaking.
Over the past year, some of the most important infrastructure in tech has buckled under AI-driven changes. AWS had a 13-hour outage after an AI coding assistant decided the best fix for a problem was to delete and recreate an entire environment. GitHub has published monthly availability reports listing repeated degraded performance across its services. The CrowdStrike incident in July 2024 wasn't caused by AI, but it reminded everyone what happens when one bad software update spreads across 8.5 million systems worldwide, costing an estimated \$5.4 billion in direct losses to the Fortune 500 alone.
Software is getting faster to produce and no more dependable. As more of the world runs on software, that gap gets more expensive.
## The speed trap
AI code generation is speeding up fast. Around 41% of all code written in 2025 was AI-generated, and that's expected to pass 50% by late 2026 in organisations with high AI adoption. Google says 25% of its code is now AI-assisted. The 2025 DORA State of AI-assisted Software Development report found 90% of technology professionals use AI at work, and over 80% believe it has made them more productive.
Higher AI adoption is linked to more software delivery throughput *and* more software delivery instability. Teams ship faster, and they break things more often.
Several studies agree. AI-assisted pull requests have 1.7 times more issues than human-written ones. Technical debt rises 30 to 41% after teams adopt AI tools. Change failure rates are up 30%, and incidents per pull request are up 23.5%. A METR study found experienced open-source developers took 19% longer to finish tasks with AI tools, while believing AI had sped them up by 20%.
That's the speed trap. Faster, not better.
## Vibe coding and the reliability gap
"Vibe coding" has caught on in developer circles. It means letting AI write code from loose prompts, accepting the output with barely any review, and hoping it works. As one widely shared critique put it, "This isn't engineering, it's hoping."
AI-generated code isn't always bad. It's unpredictable. With human code, error rates track developer experience. With AI code, quality is basically random. Every line needs checking no matter how plausible it looks. You can't skim it the way you'd trust a senior developer's work, because there's no accumulated judgment behind it.
CodeRabbit found AI-generated code had up to 75% more logic and correctness issues in areas likely to cause downstream incidents. Performance regressions were roughly 8 times more common from AI than from human developers. Security vulnerabilities show up in 45% of AI-generated code samples.
So while everyone races to ship more, the winners will be the ones who ship *reliably*.
## Why reliability is the real moat
I think about this a lot. When everyone has the same AI tools, the same models, and the same ability to churn out code and content at enormous speed, what sets you apart?
Being reliable. Novelty and being first don't do it.
People don't want software that's impressive in a demo and unpredictable every day after. They want something that works every time they reach for it. If your tool is powerful but breaks at a critical moment, the feature list doesn't matter. Trust goes instantly and it's hard to win back.
The IEEE Computer Society has been pushing reliability as a core design concern rather than an operational afterthought. In modern distributed, cloud-native platforms running mission-critical services, unreliable software has gone from an inconvenience to an existential risk. Outages can halt financial transactions, disrupt supply chains, and wreck user trust within minutes.
You do need a balance between reliability and usefulness. Software that never breaks but does nothing useful isn't worth much either. Right now, though, the balance is tilted hard toward speed and features at the expense of dependability. Teams that fix that, and treat reliability as a feature instead of a chore, are the ones building products that last.
## The amplifier effect
One of the best findings in the 2025 DORA report is that AI is an amplifier. It magnifies whatever strengths and weaknesses an organisation already has. Teams with strong engineering practices, good testing culture, and clear architecture standards use AI to get even better. Teams without those basics use AI to produce technical debt faster.
That makes sense. If your codebase is well structured and your review process is strict, AI code slots in cleanly. If the codebase is already tangled and reviews are a formality, AI speeds up the mess.
So the biggest returns on AI come from investing in the organisation around the tools, not the tools themselves. The "boring" basics (process, culture, testing, documentation) decide whether AI helps or hurts.
## What reliable software looks like
When I think about what makes software feel reliable day to day, I keep landing on a few qualities:
**Consistency.** It behaves the same way every time. No surprises, no random failures, no "it worked yesterday" moments. You build muscle memory because the tool is predictable.
**Availability.** It's there when you need it. Not intermittently down, not degraded, not throwing errors at peak hours. Reliable software respects that your work depends on it.
**Graceful handling of edge cases.** Things go wrong, inputs are unexpected, networks are flaky. Reliable software handles it without catastrophic failure. It degrades gracefully instead of crashing spectacularly.
**Transparency.** When something does go wrong, it tells you what happened and helps you recover. It doesn't quietly corrupt your data or leave you guessing.
I've seen this myself. I've used Notion heavily to run my company since the start of the year, and its AI features are a good example of reliability in practice. The output is consistent, it does what I expect, and I can count on it to handle my workflows. That consistency is worth more to me than any flashy feature that works half the time. For the price of one AI subscription, getting something that works, day after day, is great value.
## Building for reliability in an AI world
If you're building software today, the research and recent incidents point to a few priorities:
**Treat AI output as a starting point, not a finished product.** Every AI-generated line needs review. The productivity gains are real, but only if you spend the saved time on verification and testing instead of shipping faster.
**Measure stability, not just velocity.** Track change failure rates, incident frequency, and mean time to recovery alongside deployment frequency. Speed without stability is chaos with better metrics.
**Invest in the foundations.** Testing infrastructure, code review, monitoring, documentation. These decide whether AI amplifies your strengths or your weaknesses.
**Design for failure.** Assume things will break. Build redundancy, add circuit breakers, plan for graceful degradation. CrowdStrike showed that even trusted security software can take down millions of systems if failure modes aren't contained.
**Value boring technology.** Not every component needs the latest framework or the newest AI model. Often the most reliable choice is the well-understood, battle-tested one.
## Fast is easy now
Anyone can build software quickly now. AI has made code generation available to everyone in a way that would have sounded impossible a few years ago. But building quickly was never the hard part. The hard part has always been building something that works, keeps working, and earns the trust of the people who rely on it.
With so much fast, fragile software around, reliability is a competitive advantage. It's less exciting than the latest AI breakthrough, and it's what people need. Right now, a system that works consistently is enough to put you ahead.
## References
1. [Amazon's cloud 'hit by two outages caused by AI tools last year'](https://www.theguardian.com/technology/2026/feb/20/amazon-cloud-outages-ai-tools-amazon-web-services-aws), The Guardian, February 2026
2. [2024 CrowdStrike-related IT outages](https://en.wikipedia.org/wiki/2024_CrowdStrike-related_IT_outages), Wikipedia
3. [What the 2024 CrowdStrike Glitch Can Teach Us About Cyber Risk](https://hbr.org/2025/01/what-the-2024-crowdstrike-glitch-can-teach-us-about-cyber-risk), Harvard Business Review, January 2025
4. [How AI Is Reshaping Software Development and the Tech Industry in 2026](https://medium.com/@tobore/how-ai-is-reshaping-software-development-and-the-tech-industry-in-2026-4ec7f7a801df), Medium, February 2026
5. [Balancing AI tensions: Moving from AI adoption to effective SDLC use](https://dora.dev/insights/balancing-ai-tensions/), DORA, March 2026
6. [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/), METR, July 2025
7. [AI-Generated Code Quality and the Challenges we all face](https://agilepainrelief.com/blog/ai-generated-code-quality-problems/), Agile Pain Relief
8. [2025 was the year of AI speed. 2026 will be the year of AI quality](https://coderabbit.ai/blog/2025-was-the-year-of-ai-speed-2026-will-be-the-year-of-ai-quality), CodeRabbit
9. [The Evidence Against Vibe Coding: What Research Reveals About AI Code Quality](https://www.softwareseni.com/the-evidence-against-vibe-coding-what-research-reveals-about-ai-code-quality/), SoftwareSeni
10. [Reliability as a First-Class Software Engineering Requirement](https://www.computer.org/publications/tech-news/trends/software-reliability), IEEE Computer Society
11. [Announcing the 2025 DORA Report](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report), Google Cloud Blog
12. [Vibe coding is not the same as AI-Assisted engineering](https://medium.com/@addyosmani/vibe-coding-is-not-the-same-as-ai-assisted-engineering-3f81088d5b98), Addy Osmani, Medium, November 2025
