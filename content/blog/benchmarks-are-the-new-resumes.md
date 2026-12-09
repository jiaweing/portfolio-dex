---
title: "Benchmarks are the new resumes"
date: "2026-03-19"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

Not long ago, the fastest way to prove you could build software was to show the software. A polished portfolio, a side project with a nice landing page, a GitHub profile full of green squares. That's fading. When AI can generate a working app in minutes, the finished product alone stops impressing anyone. What matters now is proving the thing *works*, and how well.
Benchmarks are becoming the new credibility token: measured evidence that a system holds up under pressure. The question used to be "can you build it?" Now it's "how do you know it's good?"
## "Show me the number" replaced "show me the code"
For years, developers earned trust by shipping code. Open-source contributions, clean pull requests, well-structured repos. Those were the signals that someone knew what they were doing.
But code is getting cheaper every month. METR's 2025 randomized controlled trial found that experienced open-source developers using AI tools took 19% *longer* to finish tasks, while believing they were 24% faster. By early 2026, METR's follow-up data showed the gap closing, with some developers now seeing modest speedups. AI-assisted code generation is improving fast, and raw code output is turning into a commodity.
When everyone can produce code quickly, what sets you apart is whether that code does what it claims. A benchmark, an eval, a measured outcome. That's the proof. "Show me the number" is replacing "show me the code."
## Portfolios shifted from pretty apps to measured systems
The old developer portfolio was a gallery. A weather app, a to-do list, maybe a blog on the latest framework. They showed taste and range, but rarely answered what hiring managers actually care about: does it work reliably, and how do you know?
You can already see the shift. AI coding benchmarks like SWE-bench Verified judge agents not on how elegant the code looks but on whether their patches resolve real GitHub issues, checked by running test suites. The same logic is creeping into how people judge human work. OpenAI, Anthropic and Meta now interview engineers on practical, high-stakes skills instead of pattern-matched LeetCode problems.
"I built X" is nice. "I built X, measured Y, and improved Z by 30%" is compelling. The most interesting developers today ship features with evidence attached.
## What you measure reveals your taste
Benchmarks show judgment, not just competence. Choosing what to measure is a design decision. Benchmark latency at the 99th percentile and you're telling me you care about the worst-case user experience. Measure cost per task and you're thinking about the whole system. Track eval quality over time and you get that performance isn't static.
That holds for AI systems and human work alike. When companies release model benchmarks, which ones they highlight says as much about their priorities as the scores. Same for a developer who puts performance data in a project write-up. The numbers matter. The choice of numbers matters more.
## The three benchmark sins
The push toward measured outcomes comes with predictable failure modes, and spotting them is a signal in itself.
**Cherry-picking.** The most common one. Pick the one metric where your system looks great and ignore the five where it doesn't. AI companies do this constantly, trumpeting scores on obscure benchmarks and staying quiet on widely used ones. A 2026 Nature analysis found that many top-tier AI benchmarks don't even define what they're trying to test, which makes cherry-picking easier. The same temptation applies to your own work. Show only the flattering metrics and sharp reviewers will notice.
**Unclear baselines.** A number without context is just a number. "Our system handles 10,000 requests per second" means nothing without the hardware, the payload size, or what the old system did. Baselines tell you whether a result is impressive or just inevitable.
**Hidden costs.** A system at 95% accuracy that costs ten times more to run isn't automatically better than one at 90%. Scale AI built SWE-Bench Pro to close this kind of gap, testing agents on tasks with real-world ambiguity and flaky test environments instead of sanitized problems. A benchmark that ignores tradeoffs tells half the story.
## Benchmarks worth earning
**Latency.** Tail latency, not average. The p95 and p99 numbers show how your system behaves when things get hard. Anyone can optimize the happy path.
**Reliability.** Uptime, error rates, graceful degradation. These show a system was built to survive real users, not just pass a demo.
**Budget.** What does it cost to run? Cost efficiency is an engineering skill. A solution that works beautifully but bankrupts the team isn't a good solution.
**Eval quality.** Especially for AI systems: is your evaluation method itself trustworthy? Are the test cases representative? Are you measuring what you think you're measuring? This kind of rigor increasingly separates serious practitioners from hobbyists.
**Repeatability.** Can someone else reproduce your results? A benchmark that only works in one environment, on one day, with one dataset, is an anecdote.
## The job hunting connection
This is already changing hiring. A 2026 Karat survey of 400 engineering leaders found companies moving away from algorithm puzzle interviews toward judging practical, measurable engineering skill. Interviewers ask less "can you reverse a linked list?" and more "can you show that the system you built solved the problem?" Candidates who can walk through the benchmarks they picked, explain why those metrics mattered and show how their work moved the numbers have an edge. You don't need perfect numbers. You need some numbers, and the ability to reason about them clearly.
People without benchmarks aren't less capable. In plenty of places, especially big companies with locked-down production metrics, individual contributors just can't measure their own impact. That's a structural problem, not a personal failing. But if you can measure, you should.
## Agents need evals the same way models do
The same thinking applies to AI agents. As companies move from using models to deploying agents that act on their own, evaluation becomes essential.
IBM and Hebrew University researchers surveyed 120 agent evaluation methods and found the field still catching up to what agents actually do. Traditional model benchmarks test isolated skills. Agent evals have to test planning, tool use, error recovery and multi-step reasoning, all in realistic environments.
It mirrors the human side. A model that scores well on a coding benchmark can still fail at real software engineering, the same way METR's study showed perceived AI productivity didn't match actual productivity. Agents have the same gap: benchmarks that look good in isolation often fall apart in production.
Teams that build solid eval pipelines for their agents, measuring reliability, cost and user trust alongside accuracy, are earning the same credibility that measured portfolios give individual engineers. Knowing what to evaluate, and doing it honestly, is becoming as valuable as the engineering.
## Measurement is the craft
When output is abundant, measurement is the craft. A benchmark tells an employer, a collaborator or a user: I don't just build things. I know whether they work, and I can prove it.
The developers who do well here won't be the ones who ship the most features. They'll be the ones who picked the right things to measure, measured them honestly and told a clear story with the results.
## References
1. Becker, J., Rush, N., Barnes, E., & Rein, D. "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity." METR, July 2025. [https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
2. "We are Changing our Developer Productivity Experiment Design." METR, February 2026. [https://metr.org/blog/2026-02-24-uplift-update/](https://metr.org/blog/2026-02-24-uplift-update/)
3. "SWE-bench: Evaluating Large Language Models on Real World Software Issues." Princeton NLP. [https://www.swebench.com/](https://www.swebench.com/)
4. "SWE-bench Verified Technical Report." Verdent AI. [https://www.verdent.ai/blog/swe-bench-verified-technical-report](https://www.verdent.ai/blog/swe-bench-verified-technical-report)
5. "Is your AI benchmark lying to you?" Nature, 2025. [https://www.nature.com/articles/d41586-025-02462-5](https://www.nature.com/articles/d41586-025-02462-5)
6. "SWE-Bench Pro." Scale Labs. [https://labs.scale.com/leaderboard/swe_bench_pro_public](https://labs.scale.com/leaderboard/swe_bench_pro_public)
7. "A 360 Review of AI Agent Benchmarks." IBM Research. [https://research.ibm.com/blog/AI-agent-benchmarks](https://research.ibm.com/blog/AI-agent-benchmarks)
8. "Engineering Interviews in 2026: 3 Trends Hiring Leaders Must Prepare For." Karat, January 2026. [https://karat.com/engineering-interview-trends-2026/](https://karat.com/engineering-interview-trends-2026/)
9. "Evaluating AI Agents in Practice: Benchmarks, Frameworks, and Lessons Learned." InfoQ. [https://www.infoq.com/articles/evaluating-ai-agents-lessons-learned/](https://www.infoq.com/articles/evaluating-ai-agents-lessons-learned/)
