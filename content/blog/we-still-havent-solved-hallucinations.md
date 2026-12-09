---
title: "We still haven’t solved hallucinations"
date: "2026-04-28T11:00:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Hallucinations","LLMs","RAG","Safety","Prompt Engineering","Models","OpenAI"]
---

It's 2026 and large language models are everywhere. They write code, summarise legal documents, draft emails and run customer service bots used by millions. And they still make things up.
They do it regularly and confidently, in ordinary use as well as edge cases, and in ways that are hard to catch. Billions in research, retrieval-augmented generation, reinforcement learning from human feedback, chain-of-thought prompting, and the problem is still here. We've got better at managing it. We haven't solved it. There are good reasons to think we never will.
## The numbers are still bad
A 2026 benchmark study across 37 large language models found hallucination rates from 15% to 52% depending on the task and model. On legal queries, Stanford researchers measured rates as high as 58% to 88% across major models. In medical case summaries, hallucinations hit 64% without mitigation prompts. Even with the best prompting, GPT-4o's hallucination rate only dropped from 53% to 23% in one study published in *npj Digital Medicine*.
These aren't fringe results. They come from careful, peer-reviewed research, and they all say the same thing: hallucination is a core part of how these systems work, not a rounding error.
Some domains are worse. AI search engines hallucinate wrong facts in up to 60% of generated summaries. Customer support chatbots produce hallucinated responses 15% to 27% of the time. Hallucinated citations show up in over 30% of chatbot answers in research contexts. Knowledge workers now spend an average of 4.3 hours a week just fact-checking AI output.
## Why this keeps happening
LLMs don't "know" things. They predict the next token based on statistical patterns from training data. A fluent, confident answer doesn't mean the model checked the facts. It means the words it produced are likely, given what it learned.
That's the architecture, not a bug you can patch. The model has no internal way to tell a true statement from a plausible one. It has no concept of truth. It has a concept of likelihood.
MIT researchers found that models use *more* confident language when hallucinating than when stating facts. They were 34% more likely to use words like "definitely," "certainly" and "without a doubt" when generating wrong information. The more wrong the AI is, the surer it sounds.
That's a dangerous combination. People trust confident answers more, and the answers that most deserve suspicion are the ones that sound most authoritative.
## The mathematical case for inevitability
In early 2024, Ziwei Xu, Sanjay Jain and Mohan Kankanhalli published "Hallucination is Inevitable: An Innate Limitation of Large Language Models." Their argument was formal, not empirical.
They defined hallucination as inconsistency between a computable LLM and a computable ground truth function, then used results from learning theory to show LLMs can't learn all computable functions. So any LLM used as a general problem solver will eventually produce output that diverges from ground truth. Better training can't fix that. It's a mathematical certainty.
A separate 2024 paper, "LLMs Will Always Hallucinate, and We Need to Live With This," reached the same place using Godel's First Incompleteness Theorem and the undecidability of problems like the Halting Problem. The authors showed that every stage of the LLM process, from compiling training data to generating text, carries a non-zero chance of hallucination. No architecture change, better dataset or fact-checking layer gets that to zero.
Both papers are formal proofs by computer scientists about structural limits. You can't wave them off as skeptics being gloomy.
## RAG helps, but doesn't fix the problem
Retrieval-augmented generation is the default mitigation. Instead of relying only on what the model memorised, a RAG system fetches relevant documents and feeds them in as context before answering. Ground the model in real sources and it has less reason to invent things.
It works, up to a point. On grounded summarisation tasks, top models got down to 0.7% to 1.5% hallucination rates in 2025. For narrow, well-defined tasks, that's impressive.
But RAG brings its own failures. If retrieval pulls irrelevant or incomplete documents, the model hallucinates from bad context instead of no context. If retrieved passages conflict, the model may blend them into something none of the sources said. If the question needs reasoning beyond what the text states, the model falls back on its memorised knowledge, which is exactly where hallucinations come from in the first place.
And RAG can't help when the answer isn't in the corpus at all. Ask about something outside the document store and it will often answer anyway instead of saying it doesn't know.
## The real-world consequences are piling up
The damage is already measurable. In 2024, 47% of enterprise AI users admitted making at least one major business decision based on hallucinated content. That same year, 39% of AI-powered customer service bots were pulled back or reworked because of hallucination errors.
Deloitte delivered a report to the Australian government with multiple fabricated citations and phantom footnotes, generated by an AI tool used to fill "traceability and documentation gaps." The firm had to refund part of a roughly \$300,000 contract. Air Canada's chatbot offered a passenger a bereavement discount that didn't exist, and a dispute followed when the airline refused to honour it.
Healthcare is worse. A 2025 meta-analysis found LLMs answering oncology questions hallucinated in 23% of cases. Under adversarial conditions, that went up to 82%.
These are documented failures, happening now, at scale.
## The confidence calibration problem
One of the more promising research directions is teaching models to express uncertainty. MIT's Computer Science and Artificial Intelligence Laboratory has been working on techniques like "Reinforcement Learning with Calibration Rewards," which train models to give calibrated confidence estimates with their answers.
If a model could reliably say "I'm 30% confident in this answer," users could decide when to trust it. Hallucination would go from a hidden risk to a visible one.
Calibration is hard, though. Current models are badly calibrated. Their stated confidence has little to do with their actual accuracy. Training incentives work against it too. Models get rewarded for right answers, not for knowing when they're wrong. Reinforcement learning optimises for getting it right, not for honestly reporting doubt.
There's progress, but nothing deployment-ready that works across domains and model architectures.
## What we should do
Accepting that hallucinations are permanent doesn't mean giving up. You design for them.
First, human-in-the-loop review is non-negotiable for anything high-stakes. 76% of enterprises already do this. The question is how to make review efficient enough to be practical, not whether to do it.
Second, stack your mitigations. The best production systems in 2026 combine retrieval augmentation, uncertainty estimation, self-consistency checks and real-time guardrails. Some report up to a 96% reduction in hallucination rates. Not zero, but a big improvement.
Third, stop treating hallucination as a temporary problem the next model will fix. The "just wait for GPT-N" story is dead. OpenAI's own research named three mathematical factors that make hallucinations inevitable: epistemic uncertainty when information appears rarely in training data, model limitations where tasks exceed what the architecture can do, and computational intractability where some problems are too hard to solve.
Finally, the most underrated fix is scope. LLMs hallucinate less when you ask them to do less. A model summarising one specific document hallucinates far less than one answering open-ended questions about the world. Narrow the task and you narrow the failure.
## Where this leaves us
LLMs do things that would have sounded like science fiction ten years ago. Capability and reliability are different things, though, and we've been mixing them up for too long.
Hallucination is baked into the maths of how these models work. Stop chasing a hallucination-free model and build the verification, calibration and human processes that make these systems safe to use anyway. Build systems that know when they might be wrong, and tell you.
## References
1. Xu, Z., Jain, S., & Kankanhalli, M. (2024). [Hallucination is Inevitable: An Innate Limitation of Large Language Models](https://arxiv.org/abs/2401.11817). arXiv.
2. Banerjee, S., Agarwal, A., & Singla, S. (2024). [LLMs Will Always Hallucinate, and We Need to Live With This](https://arxiv.org/abs/2409.05746). arXiv.
3. [LLM Hallucination Statistics 2026: Hidden Risks Now](https://sqmagazine.co.uk/llm-hallucination-statistics/). SQ Magazine.
4. [It's 2026. Why Are LLMs Still Hallucinating?](https://blogs.library.duke.edu/blog/2026/01/05/its-2026-why-are-llms-still-hallucinating/) Duke University Libraries.
5. [LLM Hallucination Detection and Mitigation: State of the Art in 2026](https://zylos.ai/research/2026-01-27-llm-hallucination-detection-mitigation). Zylos Research.
6. [The Reality of AI Hallucinations in 2025](https://drainpipe.io/the-reality-of-ai-hallucinations-in-2025/). Drainpipe.
7. [A better method for identifying overconfident large language models](https://news.mit.edu/2026/better-method-identifying-overconfident-large-language-models-0319). MIT News.
8. [Teaching AI models to say "I'm not sure"](https://news.mit.edu/2026/teaching-ai-models-to-say-im-not-sure-0422). MIT News.
9. [LLM Hallucinations in 2026: How to Understand and Tackle AI's Most Persistent Quirk](https://www.lakera.ai/blog/guide-to-hallucinations-in-large-language-models). Lakera.
10. [AI hallucinations: A threat to scholarly integrity](https://www.sciencedirect.com/science/article/abs/pii/S221462962600191X). ScienceDirect.
11. [8 AI Hallucinations Examples](https://www.evidentlyai.com/blog/ai-hallucinations-examples). Evidently AI.
