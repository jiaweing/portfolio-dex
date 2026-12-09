---
title: "10 trillion parameters of nothing"
date: "2026-04-05"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Anthropic leaked Claude Mythos 5. Ten trillion parameters. That's roughly 10x the rumored size of GPT-4, a number that mostly exists to impress people who confuse size with meaning. Google answered with Gemini 3.1. The parameter arms race rolls on, every release arriving with breathless coverage and benchmark charts pointing up.
So can you tell the difference? In a normal conversation, a normal coding task, a normal business workflow, does a 10-trillion-parameter model produce noticeably better output than a 70-billion one? For most use cases, no, and that gap between what people expect and what they experience is what this post is about.
## The biggest number wins
The AI industry is addicted to scaling. For years the playbook was simple. More parameters, more data, more compute, better results. OpenAI's 2020 paper by Jared Kaplan and colleagues turned this into scaling laws, showing performance improves predictably as you increase those inputs. It worked. It powered the jump from GPT-3 to GPT-4, probably the biggest single leap in AI capability the public has seen.
So the industry kept pushing. More GPUs. More training data. More billions in infrastructure. When Anthropic accidentally exposed 3,000 unpublished assets about Claude Mythos 5, a 10-trillion-parameter model described internally as "by far the most powerful AI model we have ever developed," the story seemed confirmed. Bigger is better. The curve only goes up.
It doesn't. Not like it used to.
## The returns are already shrinking
Pure pre-training scaling, the strategy that produced GPT-4, has already hit a wall. Research from several directions says so.
A study in PNAS found language model persuasiveness shows "sharply diminishing returns" with scale, and once you adjust for basic task completion, the link between model size and performance "shrinks toward zero." Research compiled by BuildFastWithAI shows different capabilities plateau at different sizes: knowledge tasks around 30 billion parameters, reasoning around 70 billion, code generation around 34 billion, and language understanding as early as 13 billion. Only creative tasks keep benefiting much from larger scale.

```mermaid
xychart-beta
  title "Where capabilities plateau (billions of parameters)"
  x-axis ["Language understanding", "Knowledge", "Code generation", "Reasoning"]
  y-axis "Parameters (B)" 0 --> 80
  bar [13, 30, 34, 70]
```

GPT-5's launch in mid-2025 was the canary. Cal Newport, writing in The New Yorker, said the improvements felt "more like the targeted improvements you'd expect from a software update than like the broad expansion of capabilities in earlier breakthroughs." Users were less polite. Gary Marcus called it "overdue, overhyped and underwhelming."
OpenAI's internal project Orion, meant to be a blockbuster successor to GPT-4, reportedly disappointed. According to The Information, "the increase in quality was far smaller compared with the jump between GPT-3 and GPT-4." Elon Musk's xAI tried to brute-force past this with Grok 3, trained on roughly 100,000 H100 GPUs, many times GPT-4's compute. It didn't clearly beat competitors.
Same pattern every time. Each generation costs exponentially more and delivers a bit less. The curve is flattening, and marketing can't hide that.
## Ten trillion parameters for whom?
The "10 trillion parameters" framing skips over who benefits from a model this big.
Not individual developers. A 10-trillion-parameter model can't run locally. It can't run on a single GPU cluster. It lives behind an API, controlled by the company that built it, priced however they like. The cost cascades. Bigger models need more compute, which means higher API prices, which means a higher barrier for startups and independent builders.
The 2026 API market already shows the split. Frontier pricing from OpenAI and Anthropic is orders of magnitude above mid-tier or open-source options. For a startup handling thousands of requests a day, choosing between a 10-trillion-parameter model and a fine-tuned 7-billion-parameter one decides whether you have a viable business or burn through runway.
Small language models keep closing the gap. Research shows SLMs need 80 to 95 percent less compute than large models while staying competitive on focused tasks. A study comparing small and large models for requirements classification found SLMs "almost reach LLM performance across all datasets and even outperform them in recall," despite being up to 300 times smaller. For most production work, a well-tuned small model is the right tool.
The model may well be impressive. What I care about is whether that translates into anything for the people who build things.
## The real work is making models smaller
The headlines chase parameter counts up. The work that matters most is going the other way.
In March 2026, Google Research released TurboQuant, a compression algorithm that cuts KV cache memory by 6x and makes attention up to 8x faster on H100 GPUs, with zero accuracy loss. No retraining. No fine-tuning. It works on existing models out of the box, and Google released it as open research, free to use.
The market noticed. Memory chip stocks dropped immediately. If a software trick can wipe out 6x of your hardware demand overnight, the "we need more HBM" story starts to crack. Morgan Stanley analysts said core GPU memory is still needed, but efficiency gains from techniques like TurboQuant could reshape infrastructure economics.
That's the actual frontier. Not bigger models, but much more efficient ones. DeepSeek showed you could build competitive models for a fraction of the cost. TurboQuant showed you could run them in a fraction of the memory. The direction is getting 7 billion parameters to do what 70 billion used to.
That helps people build things.
## The cybersecurity paradox
Anthropic is reportedly positioning Claude Mythos 5 for "advanced cybersecurity," among other things. Reasonable pitch. A larger model with broader training could in theory spot more complex attack patterns, analyze more sophisticated threats, and reason about security architecture in more depth.
But bigger models also mean bigger attack surfaces. A 10-trillion-parameter model with broad capabilities is a better tool for attackers too, not only defenders. The reasoning that finds vulnerabilities can exploit them. The code generation that patches software can write malware.
That's not hypothetical. The more capable models get, the worse the dual-use problem becomes. The labs know it, which is why Anthropic described Mythos as potentially "too dangerous to release." The leak itself showed how fragile containment is. If a model this powerful can't stay secret before launch, the security story around deploying it deserves scrutiny.
A 10-trillion-parameter model has some cybersecurity value. It isn't obviously better than a well-deployed set of smaller, specialized models, each tuned for one security domain, easier to audit, and with a narrower attack surface.
## A number for investors, not users
"Ten trillion parameters" is a marketing number for investors and media. It belongs with megapixel counts on cameras and GHz on processors, metrics that once tracked real improvement and has long since come loose from the user experience.
The labs are stuck in a signaling game. Each needs to show it's pushing the frontier, because that's what brings in funding, talent and enterprise contracts. Parameter count is the easiest way to signal progress even when the real gains are modest. Anthropic called Mythos "a step change." Morgan Stanley called the scaling trajectory a reason to deploy capital at unprecedented scale. The story feeds itself.
People building products on these models tell a different story. The gap between the best model and the fifth-best matters far less than it did two years ago. Several labs make models of roughly similar capability. Prices are falling. Access is widening. Intelligence is turning into a commodity.
Knowing what to do with it isn't. Finding the right problem, designing a system that solves it, and shipping something people want to use. No parameter count gives you that.
## The practical test
Try this. Take a real task you do often, something concrete like summarizing a document, writing a function, drafting an email or analyzing a dataset. Run it through a 7-billion-parameter open-source model. Then run it through whatever frontier API you have.
For most tasks the difference ranges from tiny to none. The small model might be a bit less polished or miss an edge case. It will still finish the job, often in a fraction of the time and cost.
Now do that a thousand times. That's a product. For the product, the 7B model wins because it's faster, cheaper, and you control it. For most real applications, the small quality gain from a model 1,000 times larger doesn't justify the cost, latency and dependency.
That's not an argument against frontier research. Pushing the limits matters for science, for safety research, and for the small share of use cases that need maximum capability. For the 95 percent of AI applications being built right now, though, 10 trillion parameters solves a problem nobody has.
## What matters
The parameter arms race is a spectator sport. Fun to watch, fun to argue about, and almost irrelevant to building useful AI systems.
What matters is reliability, so your system works the same on the thousandth request as the first. Evaluation, so you know whether it works. User experience, so AI is useful instead of frustrating. Cost, so the thing stays economically sustainable at scale.
None of that gets better with more parameters. It gets better with engineering, clear thinking, and the judgment to pick problems worth solving.
Anthropic built a 10-trillion-parameter model, and it may well be impressive. The number on the box still tells you almost nothing about whether it helps you build something that matters. "Bigger is better" served the industry for a few years and produced real breakthroughs. That era is over, and clinging to the old playbook means the industry is running out of new ideas.

## References
1. Kaplan, J. et al., "Scaling Laws for Neural Language Models," OpenAI, January 2020. [Link](https://arxiv.org/abs/2001.08361)
2. "Scaling language model size yields diminishing returns for single-message political persuasion," PNAS, 2025. [Link](https://www.pnas.org/doi/10.1073/pnas.2413443122)
3. "LLM Scaling Laws Explained: Will Bigger AI Models Always Win?," BuildFastWithAI, 2026. [Link](https://www.buildfastwithai.com/blogs/llm-scaling-laws-explained)
4. Newport, C., "What if A.I. Doesn't Get Much Better Than This?," The New Yorker, August 12, 2025. [Link](https://www.newyorker.com/culture/open-questions/what-if-ai-doesnt-get-much-better-than-this)
5. Marcus, G., "Confirmed: LLMs have indeed reached a point of diminishing returns," November 2024. [Link](https://garymarcus.substack.com/p/confirmed-llms-have-indeed-reached)
6. "Exclusive: Anthropic acknowledges testing new AI model representing 'step change' in capabilities," Fortune, March 26, 2026. [Link](https://fortune.com/2026/03/26/anthropic-says-testing-mythos-powerful-new-ai-model-after-data-leak-reveals-its-existence-step-change-in-capabilities/)
7. "TurboQuant: Redefining AI efficiency with extreme compression," Google Research, March 24, 2026. [Link](https://research.google/blog/turboquant-redefining-ai-efficiency-with-extreme-compression/)
8. "Google's TurboQuant AI-compression algorithm can reduce LLM memory usage by 6x," Ars Technica, March 2026. [Link](https://arstechnica.com/ai/2026/03/google-says-new-turboquant-compression-can-lower-ai-memory-usage-without-sacrificing-quality/)
9. "Anthropic Claude Mythos AI: 10-Trillion Parameter," Geeky Gadgets, 2026. [Link](https://www.geeky-gadgets.com/trillion-parameter-model/)
10. "New AI Model Releases News, April 2026," Mean CEO. [Link](https://blog.mean.ceo/new-ai-model-releases-news-april-2026/)
11. "The AI Industry's Scaling Obsession Is Headed for a Cliff," WIRED, October 15, 2025. [Link](https://www.wired.com/story/the-ai-industrys-scaling-obsession-is-headed-for-a-cliff/)
12. "Does Model Size Matter? A Comparison of Small and Large Language Models for Requirements Classification," arXiv, 2025. [Link](https://arxiv.org/html/2510.21443v1)
13. "Small Language Models vs Large Language Models: Key Advantages for Engineering Teams," Augment Code, October 2025. [Link](https://www.augmentcode.com/learn/small-language-models-vs-large-language-models-key-advantages-for-engineering-teams)
14. Zeff, M., "AI Scaling Laws Are Showing Diminishing Returns, Forcing AI Labs to Change Course," TechCrunch, November 20, 2024. [Link](https://techcrunch.com/2024/11/20/ai-scaling-laws-are-showing-diminishing-returns-forcing-ai-labs-to-change-course/)
