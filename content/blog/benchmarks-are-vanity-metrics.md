---
title: "Benchmarks are vanity metrics"
date: "2026-04-15"
lastEdited: "2026-04-29T12:40:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Models","Safety","Testing","Regulation","Startups","Marketing","OpenAI","Anthropic","Google","Claude","Agents","Coding","Hallucinations"]
---

In early 2025, OpenAI's o1 scored 8.8% on Humanity's Last Exam, a benchmark built by nearly 1,000 subject-matter experts to be the hardest test ever given to an AI. It was supposed to take years to crack. By April 2026, Claude Opus 4.6 and Gemini 3.1 Pro are clearing 50%. GPT-5.4 sits at 41.6%.
The test built to humble AI got humbled instead.
You've seen this before. MMLU, GPQA, SWE-bench: every benchmark follows the same arc. Launched with fanfare, saturated within months, replaced by something harder. On SWE-bench Verified, AI went from solving 4.4% of real-world coding problems in 2023 to near-100% by 2025. Huge numbers. But if AI keeps acing every test we give it, why does trust keep falling?
## The trust gap
A March 2026 Quinnipiac poll found 76% of Americans trust AI "rarely" or "only sometimes." Just 21% trust it most of the time. And it's getting worse. In 2021, 37% of Americans were more concerned than excited about AI. By mid-2025, 50% were. A separate survey from Ohio State's Wexner Medical Center showed openness to AI in healthcare dropping from 52% to 42% between 2024 and 2026.
Models get smarter by every measure we have, and people get less comfortable. That only adds up if we're measuring the wrong thing.
## The startup vanity metric playbook
Founders know this trap. Downloads, signups, page views: vanity metrics. They look great on a pitch deck, they go up and to the right, and they tell you almost nothing about whether the product works.
AI benchmarks are the industry's vanity metrics. They're the numbers on blog posts and keynote slides. They make a horse race that generates headlines. And they're drifting further from what matters to anyone actually using these systems.
The parallel goes deep. Startups can buy downloads without building retention. AI labs can optimize for benchmarks without improving real-world reliability. A METR study in early 2026 found that roughly half of SWE-bench Verified solutions written by AI agents wouldn't actually be merged by repository maintainers. The benchmark said "solved." The real world said "not quite."
Daniel Kang's review of AI agent benchmarks found severe issues in 8 out of 10 popular ones, some misestimating agent capabilities by up to 100%. In one case, WebArena marked "45 + 8 minutes" as correct when the right answer was 63 minutes. The test passed. The math didn't.
## Why companies optimize for the wrong thing
The Stanford HAI 2026 AI Index report shows a telling dynamic. Industry now produces over 90% of all notable AI models. Yet the most capable models have stopped disclosing training code, parameter counts, dataset sizes and training duration. OpenAI, Anthropic and Google have all gone quiet.
When the internals go dark, benchmarks become the only public signal of progress. They're the one number journalists can compare, investors can track and competitors can try to beat. So that's what gets optimized.
The Stanford Foundation Model Transparency Index fills in the rest: AI companies now average just 40 out of 100 on transparency, a big drop from the year before. Less transparency means more reliance on benchmarks as the main measure of capability. More reliance means more incentive to optimize for them, whether or not the gains show up in real use.
## The convergence problem
The models are also converging. Claude Opus 4.6 and Gemini 3.1 Pro both clear 50% on Humanity's Last Exam. GPT-5.4 is right behind at 41.6%. Across the top tier, the gaps keep shrinking.
When every model aces the same tests, the test stops telling them apart. It's like comparing sprinters who all run a 9.8-second 100 meters. The number says nothing about who wins the race you care about.
If intelligence is turning into a commodity, at least as benchmarks measure it, the difference has to come from somewhere else. Taste. User experience. Reliability. How well the system handles the messy, ambiguous, context-heavy problems benchmarks never capture.
## What benchmarks can't measure
An Oxford study presented at NeurIPS reviewed 445 AI benchmarks and found many are "built on unclear definitions or weak analytical methods, making it difficult to draw reliable conclusions about AI progress, capabilities or safety." The EU's AI Watch listed nine core challenges with AI benchmarking, including that many benchmarks "fail to measure what they claim to measure."
What matters most in production is exactly what benchmarks are worst at capturing:
- **Error recovery.** When the model gets it wrong, how does it fail? Does it hallucinate with confidence or flag its uncertainty?
- **User retention.** Do people keep coming back because it actually helped them do their job, not because it scored well on a test?
- **Deployment success rates.** How often does the output work the first time, without a human fixing it?
- **Security and safety.** Can it be jailbroken? Does it leak sensitive data? No benchmark score tells you.
- **Net time saved.** After error correction, fact-checking and rework, does the AI save time? Or does it just move the work from creating to checking?
These are hard to measure and don't fit on a leaderboard.
## What honest evaluation looks like
Some efforts are heading the right way. SWE-bench Pro raised task difficulty and tightened dataset controls to look more like professional software work. SWE-bench Live adds fresh tasks monthly to avoid contamination. METR's work on whether human maintainers would actually accept AI-written code is a step toward measuring usefulness instead of test-passing.
The industry needs a deeper change, though. Honest AI evaluation would look less like standardized testing and more like what mature software companies track: deployment success rates, user retention, error recovery, time-to-value and customer satisfaction.
The EU AI Act's transparency requirements are a policy-level admission that benchmark scores aren't enough. California's AI Training Data Transparency Act goes further and requires disclosure of what models were trained on. Both are imperfect, but they point toward accountability beyond a number on a leaderboard.
## Benchmarks served a purpose
I'm not saying throw them out. Early in this AI wave they were useful. When GPT-3 couldn't reliably answer basic questions, MMLU was a real measure of progress. When no AI could fix a real bug in a real codebase, SWE-bench was a fair proxy for coding ability.
Then marketing captured them. They're now the main way AI progress gets explained to the public, investors and policymakers, and they're no longer up to the job.
"Which model scored highest on the latest test" and "which model actually works when you use it for something that matters" are very different questions. Right now we only ask the first one.
## References
1. [Humanity's Last Exam](https://agi.safe.ai/), Center for AI Safety & Scale AI
2. [The 2026 AI Index Report](https://hai.stanford.edu/ai-index/2026-ai-index-report), Stanford HAI
3. [12 Graphs That Explain the State of AI in 2026](https://spectrum.ieee.org/state-of-ai-index-2026), IEEE Spectrum
4. [Humanity's Last Exam Leaderboard 2026](https://pricepertoken.com/leaderboards/benchmark/hle), Price Per Token
5. [As more Americans adopt AI tools, fewer say they can trust the results](https://techcrunch.com/2026/03/30/ai-trust-adoption-poll-more-americans-adopt-tools-fewer-say-they-can-trust-the-results/), TechCrunch
6. [Quinnipiac University Poll on AI](https://poll.qu.edu/poll-release?releaseid=3955), Quinnipiac University
7. [Key findings about how Americans view artificial intelligence](https://www.pewresearch.org/short-reads/2026/03/12/key-findings-about-how-americans-view-artificial-intelligence/), Pew Research Center
8. [Americans May Be Losing Trust for AI in Health Care](https://www.usnews.com/news/health-news/articles/2026-04-07/americans-may-be-losing-trust-for-ai-in-health-care-survey), U.S. News
9. [Many SWE-bench-Passing PRs Would Not Be Merged into Main](https://metr.org/notes/2026-03-10-many-swe-bench-passing-prs-would-not-be-merged-into-main/), METR
10. [AI Agent Benchmarks are Broken](https://medium.com/@danieldkang/ai-agent-benchmarks-are-broken-c1fedc9ea071), Daniel Kang
11. [AI benchmarking: Nine challenges and a way forward](https://ai-watch.ec.europa.eu/news/ai-benchmarking-nine-challenges-and-way-forward-2025-09-10_en), EU AI Watch
12. [Study identifies weaknesses in how AI systems are evaluated](https://www.oii.ox.ac.uk/news-events/study-identifies-weaknesses-in-how-ai-systems-are-evaluated/), Oxford Internet Institute
13. [Transparency in AI is on the decline](https://news.stanford.edu/stories/2025/12/foundation-model-transparency-index-ai-companies-information), Stanford Report
14. [The Benchmarks Are Lying to You: Why You Should A/B Test Your AI](https://blog.growthbook.io/the-benchmarks-are-lying/), GrowthBook
15. [OpenAI moves beyond SWE-bench Verified as coding benchmarks saturate](https://tessl.io/blog/openai-moves-beyond-swe-bench-verified-as-coding-benchmarks-saturate/), Tessl
