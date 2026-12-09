---
title: "Anthropic keeps breaking things"
date: "2026-04-06"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

Anthropic had one of the most turbulent months in AI history. In March 2026, the company shipped 14+ product launches, suffered at least five significant outages, accidentally leaked the existence of its next-generation model through an unsecured data store, and then, on the last day of the month, published the entire source code of Claude Code to the public npm registry. All while positioning itself as the company building the safest AI in the world.
Anthropic clearly makes good models. The question is whether the organization behind them can keep up with its own pace.

```mermaid
timeline
  title March 2026
  Mar 2 : Claude.ai and Claude Code outage
  Mar 23 : Max plan usage limits drain in minutes
  Mar 26 : Mythos leak reported and limit change confirmed
  Mar 31 : Claude Code source published to npm
```
## The outages
On March 2, thousands of users reported they couldn't access [Claude.ai](http://Claude.ai) or Claude Code. The outage hit just days after Anthropic's app climbed to the top of the App Store charts, driven by a surge of attention following the company's dispute with the Pentagon. The company's status page confirmed "elevated errors" across consumer-facing surfaces, while the API remained functional. Anthropic attributed the disruption to unprecedented demand, but the root cause appeared to be basic infrastructure scaling, specifically authentication paths that buckled under load.
That outage lasted over two hours and was mostly forgotten.
Then came March 23. Users on Max plans, the \$100 to \$200 per month tiers, reported hitting session limits within 10 to 15 minutes. Usage meters advanced even when users had stopped all active work. One user documented his usage indicator jumping from baseline to 91% in three minutes while running zero prompts. Over 2,140 unique reports hit Downdetector by midday. Anthropic's status page? "All Systems Operational."
Reddit threads filled with reports of full weekly limits exhausted in a single afternoon. Paying customers were locked out for hours with no information about when limits would reset. For days, Anthropic said nothing.
The outages continued through the final week of March. On March 25, elevated connection reset errors hit Claude Cowork sessions. On March 27, both Sonnet 4.6 and Opus 4.6 showed elevated errors. The status page logged incident after incident, a pattern that The New Stack would later summarize as "14+ launches, 5 outages" in a single month.
## The silent rate limit cut
The March 23 usage crisis was the visible edge of a deliberate policy change that Anthropic made without telling anyone.
Earlier in March, the company had rolled out a "usage promotion" that doubled limits during off-peak hours for Free, Pro, Max, and Team plans. The promotion ran from March 13 through March 28. It sounded generous, but when it expired, users found baseline limits felt like a fraction of what they'd been paying for.
On March 26, after Forbes, MacRumors, and TechRadar had all picked up the story, Anthropic's Thariq Shihipar finally posted a statement on X: "To manage growing demand for Claude we're adjusting our 5 hour session limits for free/Pro/Max subs during peak hours."
The key phrase was "move through your 5-hour session limits faster than before," a polished way of saying "we're giving you less." During peak hours, session limits could drain in under five minutes of actual usage.
The timing looked calculated: a temporary off-peak boost softens a coming cut to peak-hour limits, or at least delays the outrage until the promotion ends.
## The Mythos leak
While infrastructure buckled under existing demand, Anthropic was preparing to announce its most ambitious model yet, and didn't get to do it on its own terms.
On March 26, Fortune reported that nearly 3,000 unpublished assets had been discovered in a publicly accessible, unsecured data store. Among them: details about Claude Mythos, a model positioned in a new tier called "Capybara," above the existing Opus tier. Leaked draft blog posts described it as having approximately 10 trillion parameters, achieving "dramatically higher scores" than Claude Opus 4.6 on coding, academic reasoning, and cybersecurity benchmarks, and being "by far the most powerful AI model we have ever developed."
It wasn't a sophisticated hack but a CMS misconfiguration. Anthropic uploaded the assets but failed to mark them as private, leaving them in a publicly searchable data lake. Two cybersecurity researchers, Roy Paz of LayerX Security and Alexandre Pauwels of the University of Cambridge, independently discovered the cache before Fortune's inquiry prompted Anthropic to lock it down.
Anthropic confirmed the model's existence, calling it "a step change" in AI performance and "the most capable we've built to date." The company said it was being trialed by early access customers. The leaked documents also revealed plans for an invite-only CEO summit in Europe, part of Anthropic's push to sell AI models to large corporate customers.
The leaked draft blog post described Claude Mythos as posing "unprecedented cybersecurity risks" and being "currently far ahead of any other AI model in cyber capabilities." A company warning the world about cybersecurity threats couldn't secure its own CMS.
## The source code spill
Then, on March 31, someone at Anthropic shipped the entire source code of Claude Code to the public npm registry. All of it. 512,000 lines of code across 1,906 TypeScript files, including 44 hidden feature flags and various internal assets that were never meant to see the light of day.
The cause was reportedly a misconfigured debug file. One configuration error, and the complete internals of one of the most widely used AI coding tools were public knowledge. Cybernews and multiple outlets covered the incident, and cached copies circulated before Anthropic could pull the package.
This wasn't a model safety failure or an alignment problem. Someone didn't double-check a publish configuration, an error any growing software company might make, except most aren't telling the world they should be trusted with the most powerful AI systems ever built.
## The pattern
Each incident alone is understandable. Outages happen when demand surges. Rate limits get adjusted as infrastructure strains. CMS misconfigurations happen. npm publishes go wrong. Every fast-growing technology company has experienced some version of these problems. AWS had similar growing pains in its early years. So did every major cloud provider.
Together they matter. Five significant outages in one month. A silent rate limit reduction that was only acknowledged after media pressure. A data leak caused by failing to click a "private" checkbox. A source code spill caused by a debug configuration. These are mundane failure modes that good operational practice is supposed to catch before they reach users.
Anthropic shipped more product in February and March 2026 than most AI companies ship in a year. Extended thinking, voice mode, computer use, Claude Code improvements, Opus 4.6, and more. The pace was impressive, but pace without operational discipline is velocity toward the next incident.
## The trust problem
Anthropic's pitch is built on trust. The company's founding story centers on AI safety. Its Responsible Scaling Policy is the most detailed framework any major AI lab has published for self-governance. Dario Amodei has repeatedly made the case that Anthropic is the company that takes the risks seriously.
Anthropic's safety research is substantive, and the Responsible Scaling Policy is a genuine contribution. But safety also means executing reliably on the basics.
Every outage erodes the case for AI agents handling critical workflows. Every silent policy change undermines the claim of transparency. Every operational leak, whether it's a CMS misconfiguration or an npm publish error, raises the question: if they can't secure a data store, how do we trust them with models they describe as potentially dangerous?
Anthropic aspires to build AI safe enough to trust with high-stakes decisions, but trust is built in the boring parts: uptime, clear communication, and operational rigor. They don't make exciting announcements, but they determine whether anyone should depend on your infrastructure.
## The industry mirror
Anthropic's March is a compressed version of what the whole AI industry is experiencing. Every major lab is racing to ship bigger models, more features, and more ambitious capabilities while infrastructure, operations, and reliability lag behind.
Previous technology waves did the same. Early cloud computing was plagued by outages that would be unacceptable today. Mobile platforms launched with security holes that took years to close. Capability runs ahead, reliability catches up later, and the survivors invest in the boring stuff before the market forces them to.
Anthropic is shipping a model with 10 trillion parameters. That's an extraordinary technical achievement, but parameters without uptime are a demo, not a product.
## What needs to happen
The fix is unglamorous. Anthropic needs to communicate changes before they happen, not after Reddit figures them out. If rate limits are being adjusted, tell users first, in plain language, with actual numbers. "Move through your limits faster" should never appear in an official communication again.
The company needs operational investment that matches its product ambition. If you're going to ship features that consume more tokens, like extended thinking, voice mode, and expanded context windows, you need the infrastructure to support them at the service levels you're advertising. Selling \$200 per month plans that drain in five minutes during peak hours isn't a viable long-term strategy.
And the data hygiene issues need to stop. A company that describes its own models as posing "unprecedented cybersecurity risks" cannot afford CMS misconfigurations and accidental npm publishes. These are the fundamentals.
The AI race is accelerating. OpenAI, Google, and a growing number of well-funded competitors are all fighting for the same developer and enterprise mindshare. Anthropic's edge has always been the perception that it's the thoughtful option, the lab that cares about getting things right. March 2026 tested that perception harder than any benchmark could.
## References
1. "Anthropic's Claude reports widespread outage," TechCrunch, March 2, 2026. [Link](https://techcrunch.com/2026/03/02/anthropics-claude-reports-widespread-outage/)
2. "Anthropic's Claude hit by widespread service outage," Help Net Security, March 2, 2026. [Link](https://www.helpnetsecurity.com/2026/03/02/anthropic-claude-service-disruptions-worldwide/)
3. "Is Claude Down? Anthropic Says It's Resolved the AI Tool's Outage," CNET, March 2, 2026. [Link](https://www.cnet.com/tech/services-and-software/is-claude-down-march-2-2026/)
4. "A compiled timeline and detailed reporting of the March 23 usage limit crisis," r/ClaudeCode, March 2026. [Link](https://www.reddit.com/r/ClaudeCode/comments/1s2fx9o/discussion_a_compiled_timeline_and_detailed/)
5. "Claude outages lay bare software developers' growing reliance on AI," Business Insider, March 2026. [Link](https://www.businessinsider.com/claude-outages-anthropic-ai-software-engineers-developers-coding-dependance-2026-3)
6. "Anthropic's madcap March: 14+ launches, 5 outages, and an accidental Claude Mythos leak," The New Stack, March 28, 2026. [Link](https://thenewstack.io/anthropic-march-2026-roundup/)
7. "Exclusive: Anthropic 'Mythos' AI model representing 'step change' in power revealed in data leak," Fortune, March 26, 2026. [Link](https://fortune.com/2026/03/26/anthropic-says-testing-mythos-powerful-new-ai-model-after-data-leak-reveals-its-existence-step-change-in-capabilities/)
8. "Anthropic accidentally leaked details of a new AI model that poses unprecedented cybersecurity risks," Fortune, March 27, 2026. [Link](https://fortune.com/2026/03/27/anthropic-leaked-ai-mythos-cybersecurity-risk/)
9. "The Most Powerful AI Ever Built, Claude Mythos (Leaked)," Reliable Data Engineering, March 2026. [Link](https://medium.com/@reliabledataengineering/the-most-powerful-ai-ever-built-claude-mythos-leaked-048b78cadb01)
10. "The Great Claude Code Leak of 2026," DEV Community, April 1, 2026. [Link](https://dev.to/varshithvhegde/the-great-claude-code-leak-of-2026-accident-incompetence-or-the-best-pr-stunt-in-ai-history-3igm)
11. "Spud and Mythos: New Models Break on the Shore of 2026," Forbes, April 1, 2026. [Link](https://www.forbes.com/sites/johnwerner/2026/04/01/spud-and-mythos-new-models-break-on-the-shore-of-2026/)
12. "Claude Mythos (Opus 5) Leaked: What We Know So Far," WaveSpeedAI Blog, 2026. [Link](https://wavespeed.ai/blog/posts/claude-mythos-opus-5-leak-what-we-know/)
13. "Is Claude Down? March 2026 Anthropic Outage and Failover Tips," Deployflow, March 2026. [Link](https://deployflow.co/blog/claude-anthropic-outage-protect-claude-infrastructure/)
14. "Claude Outages Surge as Anthropic Chases 2026 Revenue Lead Over OpenAI," Trending Topics, March 2026. [Link](https://www.trendingtopics.eu/claude-outages-surge-as-anthropic-chases-2026-revenue-lead-over-openai/)
15. Anthropic Claude status page, March 2026 incidents. [Link](https://status.claude.com/)
