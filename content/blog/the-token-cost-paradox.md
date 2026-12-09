---
title: "The token cost paradox"
date: "2026-03-17T19:01:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

AI is getting cheaper. Nobody disputes that. Running a model at GPT-3 level performance has gone from \$60 per million tokens in 2021 to fractions of a cent today. Andreessen Horowitz calls it "LLMflation": for an LLM of equivalent performance, the cost drops roughly 10x every year. That's faster than Moore's Law during the PC revolution, and faster than bandwidth got cheaper during the dotcom boom.
So why doesn't it feel cheaper?
Because we use far more tokens than we used to, and we use them in completely different ways. The unit price of intelligence keeps falling while the total bill keeps rising.
## The 10x drop that keeps disappearing
The raw numbers are wild. GPT-4-class performance that cost \$60 per million tokens in early 2023 now costs under a dollar. Open-source models from Meta and others have pushed prices through the floor. Quantization, better instruction tuning and software optimisations all compound on top.
Run the same workload you ran two years ago and you pay a fraction of what you used to. The catch is that almost nobody runs the same workload.
## Reasoning tokens changed the math
The biggest change came with reasoning models. When OpenAI introduced o1, and later o3, they brought in a new cost: thinking tokens. These models don't just answer. They reason step by step, generating thousands of internal tokens before the final response.
A simple question might burn 10,000 reasoning tokens internally and return a 200-token answer. At maximum reasoning settings, output token use can go up 1.6x or more compared to standard modes. In extreme cases, some reasoning models spend over 600 tokens to produce two words of output.
Reasoning tokens are billed as output tokens, usually the most expensive tier. So a query that used to cost a fraction of a cent can now cost several cents. The price didn't go up. The model is doing a lot more work.
## Agents multiply everything
Reasoning models were only the start. The real explosion is agentic workflows, where AI systems chain many calls together to finish a complex task.
SaaStr shared a good comparison between two of its own AI tools. A simple startup valuation calculator costs about \$0.0002 per use: one API call, minimal context. Its pitch deck analyzer costs roughly \$0.20 per analysis, running up to five passes through the API, each building on the last. That's an 800x difference in token use between two products at the same company.
You see this everywhere. AI code editors don't just autocomplete a line anymore. They read whole codebases, plan multi-file changes, run tests, retry on failures and go again. Every cycle burns through context windows that would have looked absurd a year ago.
## Jevons' paradox, 160 years later
In 1865, economist William Stanley Jevons noticed something odd about coal. As steam engines got more efficient, you'd expect coal use to fall. It soared instead. Cheaper energy made new uses viable, and total demand swamped the efficiency gains.
AI is doing the same thing. When DeepSeek undercut competitors on cost, Satya Nadella didn't panic. He posted: "Jevons paradox strikes again! As AI gets more efficient and accessible, we will see its use skyrocket, turning it into a commodity we just can't get enough of."
Deloitte's research shows the same pattern in enterprises. Unit token prices are falling, but total enterprise spend on AI is rising. Cloud bills climbed 19% in 2025, mostly from generative AI workloads. Users, model complexity and workload intensity are all growing faster than prices fall.
## The three layers of cost expansion
The paradox works on at least three levels.
**Depth of reasoning.** Models think harder per query. Chain-of-thought, tree search and extended reasoning all spend more tokens to get better answers. Users and developers drift toward higher quality even when it costs more.
**Breadth of application.** Tasks that never made economic sense, like analysing every support ticket in real time or reviewing every line of every pull request, are suddenly doable. Each new use adds to the total token count.
**Complexity of orchestration.** Agentic systems chain model calls, each step feeding the next. One user action can fire dozens of LLM calls behind the scenes. A workflow's token cost multiplies with the number of steps.
## So is it actually cheaper?
Depends what you measure.
Hold the task constant and yes, it's dramatically cheaper. The same simple chatbot query that cost a dollar in 2022 costs a fraction of a cent now.
But nobody holds the task constant. The moment costs drop, expectations rise. The chatbot becomes an agent. The agent gets reasoning. The reasoning agent gets tools. Every step uses more tokens and delivers more value.
That's not a bug. It's the whole point. AI's value comes from doing more, not from doing the same thing for less. The paradox means the technology is working, not that the market is broken.
The useful question for anyone building with AI is "am I getting more value per dollar?", not "is it getting cheaper?" Right now, for most applications, yes. Cost per unit of useful work is falling even as total spend rises, because each token goes into something more capable than before.
Teams that get this will invest in the right places. Teams chasing the cheapest possible token will end up in a race to the bottom, optimising the wrong number.
## References
1. Appenzeller, G. "Welcome to LLMflation: LLM inference cost is going down fast." Andreessen Horowitz, November 2024. [https://a16z.com/llmflation-llm-inference-cost/](https://a16z.com/llmflation-llm-inference-cost/)
2. Merizzi, N. et al. "AI tokens: How to navigate AI's new spend dynamics." Deloitte Insights, January 2026. [https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-tokens-how-to-navigate-spend-dynamics.html](https://www.deloitte.com/us/en/insights/topics/emerging-technologies/ai-tokens-how-to-navigate-spend-dynamics.html)
3. Lemkin, J. "The Great AI Token Paradox: How We're Simultaneously Driving AI Costs Down and Up." SaaStr, 2025. [https://www.saastr.com/the-great-ai-token-paradox-how-were-simultaneously-driving-costs-down-and-usage-through-the-roof/](https://www.saastr.com/the-great-ai-token-paradox-how-were-simultaneously-driving-costs-down-and-usage-through-the-roof/)
4. Hashmi, S. "Agentic AI's Token Paradox: When Cheaper Means More Expensive." Forbes, November 2025. [https://www.forbes.com/sites/saharhashmi/2025/11/03/agentic-ais-token-paradox-when-cheaper-means-more-expensive/](https://www.forbes.com/sites/saharhashmi/2025/11/03/agentic-ais-token-paradox-when-cheaper-means-more-expensive/)
5. "The LLM Cost Paradox: How 'Cheaper' AI Models Are Breaking Budgets." IKANGAI, 2025. [https://www.ikangai.com/the-llm-cost-paradox-how-cheaper-ai-models-are-breaking-budgets/](https://www.ikangai.com/the-llm-cost-paradox-how-cheaper-ai-models-are-breaking-budgets/)
6. "Why the AI world is suddenly obsessed with a 160-year-old economics paradox." NPR Planet Money, February 2025. [https://www.npr.org/sections/planet-money/2025/02/04/g-s1-46018/ai-deepseek-economics-jevons-paradox](https://www.npr.org/sections/planet-money/2025/02/04/g-s1-46018/ai-deepseek-economics-jevons-paradox)
7. "LLM inference prices have fallen rapidly but unequally across tasks." Epoch AI, March 2025. [https://epoch.ai/data-insights/llm-inference-price-trends](https://epoch.ai/data-insights/llm-inference-price-trends)
