---
title: "AI errors get harder to catch"
date: "2026-04-16"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Hallucinations","Agents","Safety","LLMs","Models"]
---

Chad Olson was driving home from work in Minneapolis when his Gemini chatbot told him he had a family reunion planning session on his calendar. He asked it to summarize his recent emails. The bot described messages from people named Priscilla and Shirley asking him to pick up Captain Morgan rum and Klondike bars. Olson had no idea who these people were. None of it was real.
The unsettling part was how detailed, conversational and *normal-sounding* the fabrication was. It took real effort to work out it was wrong. That's where we're heading: as AI gets better at sounding right, we get worse at noticing when it's wrong.
## The confidence-competence gap
AI models really are improving. On Vectara's hallucination leaderboard, the best models in early 2026 sit below a 5% hallucination rate on factual consistency benchmarks. Top performers like GPT-5.4-nano hit 3.1%, and some specialized models go below 2%. In 2024, hallucination rates routinely topped 15-20%. That's real progress.
The catch is that the errors left over are harder to spot *because* the baseline is so much better. When a model was wrong 20% of the time, you stayed skeptical. You checked things and read outputs with a critical eye. At 3-5%, your guard drops. The outputs read smoothly, cite plausible details and follow a logical structure. What slips through now is subtle distortion wrapped in confident prose, where it used to be obvious nonsense.
Google's Gemini family shows the problem clearly. Gemini 3 Pro scored highest on FACTS benchmarks for overall knowledge, yet had an 88% hallucination rate on the AA-Omniscience index. The model that knew the most was also the least aware of what it didn't know. Researchers called it the "Gemini Paradox." Knowing more doesn't make a model more honest about uncertainty.
## Automation complacency isn't new, but AI makes it worse
Human factors research has a name for this: automation complacency. Use a reliable system long enough and you stop paying close attention. Pilots get it with autopilot. Radiologists get it with AI-assisted imaging. Knowledge workers are now getting it with AI assistants.
A 2026 study by Le and Kunz, "When Humans Stop Thinking," ran six experiments with over 1,300 participants. AI complacency had little to do with technical skill. The machine's fluent presentation created a false sense of security. Over time, employees slipped into what the researchers call a "human-out-of-the-loop" routine, deliberately skipping validation of AI-generated content even when it had errors.
Forbes called it the "complacency paradox": the more teams trust AI, the less they critically analyse its output. Add micro-hallucinations, the small factual errors that don't set off alarms, and oversight wears away slowly without anyone noticing until something breaks.
We've seen this before. GPS eroded our sense of direction. A study in Frontiers in Neuroscience showed turn-by-turn navigation encourages passive spatial processing and weakens people's ability to learn their surroundings. Calculators replaced mental arithmetic. Spell-check weakened spelling. Each tool was useful, and each time the skill it replaced quietly withered. AI is doing the same to verification and critical thinking, with higher stakes, because its outputs are far more convincing.
## The real nightmare: agentic error propagation
Agents make all of this much worse. When one chatbot hallucinates, a human might catch it. When Agent A hallucinates and hands its output to Agent B, which reasons on top of it and feeds Agent C's execution, the error gets buried in a chain no single person is watching end to end.
Researchers call this the reliability compounding problem. If each agent in a five-step chain is 95% accurate, the whole system drops to roughly 77%. At 90% per step, you're at 59%. The math doesn't forgive, and it gets worse as systems grow.
A Towards Data Science analysis described the "17x error trap" in multi-agent architectures, where naive orchestration multiplies error rates far past what any single model would produce. The failures are sneaky. Cascading failures pass plausible-looking outputs down the chain. Silent failures produce a final output that looks fine despite being built on broken intermediate steps.
One researcher said people should drop the idea that an agentic system is safe because some agents are assigned to be controllers or fact-checkers. The checking agents have the same limitations as the agents they check.
## What works
There's no silver bullet. Some verification approaches do work better than others.
**Structured output validation.** Stop asking "does this look right?" and define specific, checkable constraints. Does the output have the required fields? Are the numbers within expected ranges? Do the cited sources exist? This catches a surprising number of errors because it forces evaluation against concrete criteria instead of vibes.
**Dual-model cross-checking.** Run the same prompt through several models and compare. Disagreements flag possible hallucinations. This is showing up in production workflows, especially high-stakes ones like code review and financial analysis. It helps, but there's a recursive trust problem: you're using AI to check AI, and both models fail in similar ways.
**Process-level monitoring over output-level review.** Log and validate the intermediate steps in multi-agent workflows, not only the final output, and you catch errors before they compound. It's showing your work in math class. It costs more, but it stops errors at the source instead of five steps downstream.
**Deliberate friction.** Some organisations are intentionally slowing down AI-assisted workflows for high-stakes decisions. Speed kills scrutiny. When review pipelines are built to be fast, people treat them as rubber stamps. Deliberate pause points force a real look.
## The spectrum is shifting
It's tempting to say "AI is unreliable, don't trust it." That misses it. AI reliability sits on a spectrum, and the spectrum is improving. Models are better than a year ago and will be better next year.
Our verification instincts haven't kept up. We're tuned for a world where AI errors were obvious and frequent. Now that they're rare and subtle, we need verification built for that, not habits left over from when outputs were obviously broken.
The other tempting answer is "just have humans check everything." That defeats the point of automation. If every AI output needs full human review, you've added a step without saving any time. The economics only work if people can focus on the cases that need it.
This is a trust calibration problem. Research on trust in AI shows both over-trust and under-trust go badly. Over-trust misses errors. Under-trust wastes effort and gets tools abandoned. You want calibrated trust: an accurate picture of where the AI is reliable and where it isn't.
That's harder than it sounds. You need to know *what kinds* of mistakes models make, *when* they're most likely, and *how* they show up. Verification has to be treated as a skill worth building.
The better AI gets, the more this skill matters. When errors were everywhere, catching them was easy. Now they hide in the long tail of confident, fluent, almost-right outputs, and finding them takes real expertise and deliberate effort.
## References
1. [AI Is Getting Smarter. Catching Its Mistakes Is Getting Harder](https://www.wsj.com/tech/ai/ai-is-getting-smarter-catching-its-mistakes-is-getting-harder-85612936), The Wall Street Journal
2. [Vectara Hallucination Leaderboard](https://github.com/vectara/hallucination-leaderboard), GitHub
3. [AI Hallucination Rates & Benchmarks in 2026](https://suprmind.ai/hub/ai-hallucination-rates-and-benchmarks/), Suprmind
4. [When Humans Stop Thinking: Tackling the Silent Threat of AI Complacency in Service Operations](https://www.servsig.org/wordpress/2026/03/the-future-of-work-the-silent-threat-of-ai-complacency/), Le and Kunz, 2026
5. [The Complacency Paradox: Trusting AI Without Losing Your Edge](https://www.forbes.com/councils/forbestechcouncil/2025/04/23/the-complacency-paradox-trusting-ai-without-losing-your-edge/), Forbes
6. [Rethinking GPS Navigation: Creating Cognitive Maps Through Auditory Clues](https://pmc.ncbi.nlm.nih.gov/articles/PMC8032695/), Frontiers in Neuroscience
7. [Why Your Multi-Agent System is Failing: Escaping the 17x Error Trap](https://towardsdatascience.com/why-your-multi-agent-system-is-failing-escaping-the-17x-error-trap-of-the-bag-of-agents/), Towards Data Science
8. [What Is the Reliability Compounding Problem in AI Agent Stacks?](https://www.mindstudio.ai/blog/reliability-compounding-problem-ai-agent-stacks/), MindStudio
9. [Error Propagation in Agentic Systems](https://www.linkedin.com/pulse/error-propagation-agentic-systems-what-you-need-know-before-romeo-q3qef), LinkedIn
10. [Trust in AI: Progress, Challenges, and Future Directions](https://www.nature.com/articles/s41599-024-04044-8), Nature Humanities and Social Sciences Communications
11. [The Age of De-Skilling](https://www.theatlantic.com/ideas/archive/2025/10/ai-deskilling-automation-technology/684669/), The Atlantic
12. [Automation Complacency Is an Emerging Risk in Healthcare AI](https://www.healthcareitnews.com/news/automation-complacency-emerging-risk-healthcare-ai), Healthcare IT News
