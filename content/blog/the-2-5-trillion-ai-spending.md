---
title: "The $2.5 trillion AI spending"
date: "2026-03-16"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Business"]
tagColors: {"Business":"red"}
postTags: []
---

Gartner forecasts \$2.52 trillion in worldwide AI spending for 2026, up 44% on the year before. In one year, the world will put more money into AI than the GDP of most countries. Nobody needs convincing that the number is big. What's worth looking at is where the money goes, who keeps the value, and whether the logic holding it together is as solid as it looks.
## Where the money goes
Gartner's breakdown leans heavily toward infrastructure. Of the \$2.52 trillion, \$1.37 trillion, roughly 54%, goes into AI infrastructure: servers, networking, storage, and the data centres that house them. AI services (consulting, integration, managed services) take another \$589 billion. AI software takes \$452 billion. Everything else (models, platforms, cybersecurity, data tooling) fills the small remainder.

```mermaid
xychart-beta
    title "Gartner 2026 AI spending forecast (USD billions)"
    x-axis ["Infrastructure", "Services", "Software"]
    y-axis "USD billions" 0 --> 1500
    bar [1370, 589, 452]
```

Spending on AI-optimised servers alone is forecast to grow 49% in 2026, driven by GPU clusters and AI-ready data centres. Most of this money isn't companies buying AI to use it. It's companies building the base layer so AI *can* be used, at scale, later.
Inside infrastructure, chips are the biggest cost. McKinsey estimates roughly 60% of data centre spending goes to chips and computing hardware. That puts TSMC, the foundry making GPUs for Nvidia, Broadcom, AMD, and others, right in the middle of the wave. Nvidia is even more concentrated: Jensen Huang has estimated \$3 to \$4 trillion in total AI infrastructure spending by the end of the decade, and Nvidia GPUs are still the default for training and inference.
## The hyperscaler bet
The four biggest cloud providers, Microsoft, Alphabet, Amazon, and Meta, are on track to spend upward of \$650 billion on AI in 2026, according to Bridgewater Associates. That's up from roughly \$410 billion in 2025 and \$230 billion in 2024. Wall Street keeps underestimating it. Goldman Sachs noted that consensus forecasts expected 19% growth in hyperscaler capex for both 2024 and 2025. Actual growth was 54% and 64%.
They aren't doing this out of charity. They're racing to lock customers onto their clouds, where AI workloads create long-term switching costs. Microsoft bundles Copilot into Office and Azure. Google puts Gemini across Workspace and Cloud. Amazon builds Bedrock into AWS. It's the cloud wars playbook from the 2010s: subsidise infrastructure now, collect margins later.
Bridgewater's Greg Jensen has warned that the AI boom has entered a "more dangerous phase," with exponentially rising spending on physical infrastructure and more reliance on outside capital. The gap between investment and revenue is getting wider.
## Jevons paradox, or why cheaper AI might mean more spending
In 1865, economist William Stanley Jevons noticed something odd about coal. As steam engines got more efficient and used less coal per unit of work, total coal use *went up*. Cheaper energy per task meant more tasks. Efficiency didn't cut demand. It created more.
The AI industry leans hard on this idea. When DeepSeek showed capable models could be trained for a fraction of what frontier labs spend, the stock market panicked. Microsoft CEO Satya Nadella answered with Jevons: "As AI gets more efficient and accessible, we will see its use skyrocket, turning it into a commodity we just can't get enough of."
It's an appealing argument. If inference costs drop 75% in a year (roughly what's happened at many model providers), companies can afford to put AI into workflows they'd never have considered. Customer support, code review, document summaries, real-time translation all become viable at scale. One prompt leads to another. Token prices crash and total token use explodes.
There's real evidence for it. Ramp's analysis of customer spending found AI infrastructure spending rises in step with spending on closed-source models, which suggests they complement each other. Companies aren't choosing between building their own and buying from OpenAI. They're doing both.
Jevons has limits, though. The original paradox was about a resource (coal) powering an economy early in industrialisation, when latent demand was huge and new uses were being invented all the time. Modern economists generally find rebound effects in mature markets are modest. So is AI closer to 1865 England or to a mature energy market? Nobody knows yet.
## Who captures the value
Follow the money upstream and the list of winners is short.
**Chip designers and foundries.** Nvidia, Broadcom, and AMD design the GPUs and accelerators. TSMC makes them. ASML builds the lithography machines TSMC needs. The supply chain is concentrated, high-margin, and capacity-constrained. Every dollar of hyperscaler capex passes through it.
**The hyperscalers.** Microsoft, Google, Amazon, and Meta are the biggest spenders *and* among the biggest winners. They build infrastructure and rent it back to enterprises at a markup. Even if individual AI workloads are low-margin today, platform lock-in creates lasting revenue.
**Services and consulting firms.** The \$589 billion services category exists because most enterprises can't deploy AI alone. They need help with integration, change management, data pipelines, and custom models. Accenture, Deloitte, and a growing crop of AI-native consultancies are lining up for that work.
Missing from the winners list, so far, are the enterprises doing the spending. Gartner itself puts AI in the "Trough of Disillusionment" for 2026, saying "the improved predictability of ROI must occur before AI can be scaled up by the enterprise." Most enterprise AI deployments are still pilots or early production. The spending is real. The returns are mostly still theoretical.
The Atlantic reported that Nvidia has done more than 50 deals where AI companies effectively pay for chips with equity, a share of future profits. The chip supplier funding its own customers looks a lot like earlier tech bubbles. It doesn't guarantee a burst, but it does mean part of the current spending is feeding itself.
## The infrastructure boom pattern
The tech industry has made giant infrastructure bets ahead of proven demand before.
In the late 1990s, telecom companies laid huge amounts of fibre-optic cable during the dot-com boom. When the bubble burst, many went bankrupt. The fibre stayed in the ground and eventually carried the broadband internet that the next generation of tech companies was built on.
In the early 2010s, cloud computing followed a similar path. Amazon, Microsoft, and Google spent billions on data centres before most enterprises were ready to move. It took years for cloud revenue to justify it. But the builders captured the platform layer and have dominated enterprise tech since.
The AI buildout of 2025 and 2026 rhymes with both. Capital is flowing before demand is proven. The companies building it are mostly the ones that won the cloud wars. The bet is the same too: whoever controls compute controls the value chain.
What matters is whether demand catches up before patience (and capital) runs out. Bridgewater's "more dangerous phase" warning is about exactly that: fast-rising fixed costs and more outside financing make the whole thing fragile, even if the long-term thesis is right.
## The FOMO factor
Not all of the \$2.5 trillion is rational investment. Gartner's own analysts admit it. John-David Lovelock noted that "organizations with greater experiential maturity and self-awareness are increasingly prioritizing proven outcomes over speculative potential," which is a polite way of saying many organisations are spending on AI because they feel they have to, without a clear plan for ROI.
Boards want an "AI strategy." Nobody wants to be left behind. Vendors are very happy to sell into that fear. Gartner notes that while AI sits in the Trough of Disillusionment, it will mostly be sold to enterprises by incumbent software providers rather than bought as a new project with clear goals. A big chunk of enterprise AI spending is getting bundled into existing contracts, not pulled by demand.
History says some of this spending gets clawed back. Once the excitement fades and pilots fail to show measurable returns, CFOs will look harder at AI line items. Whether today's AI budgets survive their first renewal cycle, about 18 months out, is a real question.
## What to watch
Three signals will decide whether the \$2.5 trillion thesis holds.
**Enterprise ROI evidence.** The spending only lasts if companies start showing concrete returns. Look for case studies that go past "we saved X hours" to "we grew revenue by Y%" or "we cut costs by Z% at scale." Until those are common, the spending runs on faith.
**Inference cost trajectories.** If inference keeps getting cheaper fast, the Jevons argument gets stronger: more use cases become viable, which means more infrastructure spending to serve them. If cost declines flatten, the demand explosion may stall.
**Capital market tolerance.** Most of the buildout is paid for with retained earnings from cloud and advertising, but the marginal dollar increasingly comes from debt and equity markets. If rates rise or investor mood turns, that pipeline could tighten fast. Nvidia's equity-for-chips deals show how creative the financing is already getting.
The \$2.5 trillion figure is a collective bet on the future of computing. Some of it will pay off. Some of it will be written off. The hard part is telling which is which before the cycle turns.
## References
1. Gartner, "Worldwide AI Spending Will Total \$2.5 Trillion in 2026," January 2026. [Link](https://www.gartner.com/en/newsroom/press-releases/2026-1-15-gartner-says-worldwide-ai-spending-will-total-2-point-5-trillion-dollars-in-2026)
2. Bridgewater Associates via Reuters, "Big Tech to invest about \$650 billion in AI in 2026," February 2026. [Link](https://www.reuters.com/business/big-tech-invest-about-650-billion-ai-2026-bridgewater-says-2026-02-23/)
3. Goldman Sachs, hyperscaler capex forecast analysis, cited in The Motley Fool, February 2026. [Link](https://www.fool.com/investing/2026/02/14/nvidia-stock-good-news-amazon-google-meta-microsof/)
4. McKinsey, data center spending allocation estimates, cited in The Motley Fool, February 2026. [Link](https://www.fool.com/investing/2026/02/27/hyperscalers-plan-to-spend-700-billion-on-ai-2026/)
5. Ramp, "Inside the rapidly growing, and surprisingly narrow, AI infrastructure market," 2026. [Link](https://ramp.com/velocity/ai-infrastructure-spending-2026)
6. NPR Planet Money, "Why the AI world is suddenly obsessed with Jevons paradox," February 2025. [Link](https://www.npr.org/sections/planet-money/2025/02/04/g-s1-46018/ai-deepseek-economics-jevons-paradox)
7. William Stanley Jevons, *The Coal Question*, 1865.
8. The Atlantic, "Something Ominous Is Happening in the AI Economy," December 2025. [Link](https://www.theatlantic.com/economy/2025/12/nvidia-ai-financing-deals/685197/)
9. TechCrunch, "The billion-dollar infrastructure deals powering the AI boom," February 2026. [Link](https://techcrunch.com/2026/02/28/billion-dollar-infrastructure-deals-ai-boom-data-centers-openai-oracle-nvidia-microsoft-google-meta/)
10. Gartner, "Worldwide IT Spending to Grow 10.8% in 2026, Totaling \$6.15 Trillion," February 2026. [Link](https://www.gartner.com/en/newsroom/press-releases/2026-02-03-gartner-forecasts-worldwide-it-spending-to-grow-10-point-8-percent-in-2026-totaling-6-point-15-trillion-dollars)
