---
title: "TSMC is the only AI company that matters"
date: "2026-04-18"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Chips","Hardware","Geopolitics","China","US","Moats","Economics"]
---

Nvidia is on an eleven-day winning streak. Chip stocks are surging. But the real story is TSMC, the company that makes the chips.
Every major AI company's product roadmap runs through a single set of fabrication plants in Taiwan. Nvidia, Apple, AMD, Broadcom, Qualcomm, all of them depend on TSMC to turn their chip designs into physical silicon. That's a single point of failure for the entire AI economy.
## The numbers behind the monopoly
TSMC's dominance has only intensified with the AI boom.
In 2025, TSMC's share of the global foundry market rose to nearly 70%. Samsung, once considered a formidable rival, sits at a distant second with roughly 7%. The gap between first and second in advanced chip manufacturing has never been wider.
In Q1 2026, 61% of the company's revenue came from its high-performance computing segment, which includes the AI chips it manufactures for Nvidia and others. That's up from 55% the previous quarter. Gross margins hit 66%, driven by pricing power that only a near-monopoly can command. The company raised its full-year revenue forecast to more than 30% growth and pushed capital expenditure to the high end of its \$52 billion to \$56 billion guidance, up as much as 37% from 2025.
TSMC isn't riding the AI wave. It is the wave.
## Why Nvidia's rally is really a TSMC story
When Nvidia's stock surges, that's a demand signal for TSMC's fabrication capacity. Nvidia designs chips. TSMC builds them. Without TSMC's leading-edge 3nm and upcoming 2nm processes, Nvidia's H100, H200, and Blackwell architectures don't exist as physical products.
The same is true for every other AI chip designer. AMD's MI300 series, Broadcom's custom AI accelerators, Apple's M-series silicon, they all come off TSMC production lines. When ASML and TSMC both posted strong forecasts in the same week in April 2026, Reuters noted it as confirmation that the AI spending boom remains intact. All of that spending flows through one company.
Deloitte estimates that generative AI chips will approach \$500 billion in revenue in 2026, roughly half of all global chip sales. TSMC's internal projections point to annualized growth exceeding 50% for AI-related chips through 2029. Value and risk are concentrated in a single manufacturer.
## The competition that isn't
Why can't someone else make these chips? Samsung has been trying. It was technically first to market with 3nm gate-all-around transistors. Being first means nothing if you can't yield reliably. Reports indicate Samsung's 3nm yields have been stuck around 50%, compared to TSMC's roughly 90%. When designing an advanced chip costs around \$800 million and annual production runs require \$20 to \$30 billion in investment, customers cannot afford to gamble on a foundry that might fail in mass production. Orders go to the most reliable manufacturer, and that has been TSMC for over a decade.
Intel's 18A process node is now in high-volume production at its new Arizona fab, but no major outside customers have publicly committed to manufacturing there. Intel received \$8.9 billion from the US government under the CHIPS Act and a \$5 billion investment from Nvidia, but Nvidia did not commit to actually making chips at Intel Foundry. Intel's foundry revenue, while growing, remains a fraction of TSMC's.
The US CHIPS Act was supposed to change this. TSMC itself is investing \$165 billion to build chip factories in Arizona, and it recently expanded its Japan plans to include 3nm manufacturing. But building a fab takes years, ramping yields takes longer, and replicating an entire ecosystem of suppliers, talent, and operational expertise takes longer still. Even with billions in subsidies, the competitive gap is measured in years, not quarters.
## The risk: one island, one company
Taiwan produces over 90% of the world's most advanced chips. TSMC alone accounts for the vast majority of that output. The island sits 100 miles from mainland China, across a strait that has seen increasing military activity. Chinese live-fire drills, bipartisan US Senate delegations to Taipei, and Trump-Xi summits are all happening in the same quarter as TSMC's record earnings calls.
A crisis in the Taiwan Strait would hit technology as much as geopolitics. Every AI model being trained, every cloud data center being expanded, every autonomous vehicle being developed, all of it depends on chips that come from fabrication plants within range of Chinese missiles. The New York Times reported in early 2026 that Silicon Valley has "stubbornly refused to shift where it gets most of its chips," prompting dire warnings from White House officials.
A 2025 study published in Science Direct analyzed three scenarios of Chinese aggression, quarantine, blockade, and full-scale invasion, and concluded that Taiwan's supply chain would be particularly vulnerable to a quarantine before 2027. The two most discussed resilience strategies, diversification and stockpiling, are long-term solutions incapable of sustaining resilience in the short term.
As one commentator put it, "TSMC is the Strait of Hormuz of AI." Just as global energy markets have a chokepoint in the Persian Gulf, the global AI economy has a chokepoint in Hsinchu.
## What this means for builders
If you're building AI products, your dependency chain looks like this: your application sits on a cloud provider, which runs on Nvidia GPUs (or AMD, or custom accelerators), which are manufactured by TSMC, which operates in Taiwan, which is in active geopolitical tension with China.
```mermaid
flowchart LR
A["Your app"] --> B["Cloud provider"]
B --> C["Nvidia / AMD / custom chips"]
C --> D["TSMC fabs"]
D --> E["Taiwan"]
```
That's a lot of single points of failure stacked on top of each other. Don't panic, but know what you depend on. The real infrastructure layer of AI is silicon fabrication, not software. The real moat is the ability to manufacture transistors at 3nm and below with 90%+ yields at scale. Exactly one company on Earth can do that reliably.
We talk about open-source models, commodity inference, and the long tail of AI applications. But every token generated, every image rendered, every agent that runs traces back to a handful of fabs operated by a single company on a single island. The most distributed technology in human history has the most concentrated supply chain.
## What decides the pace of AI
Nvidia gets the headlines and OpenAI gets the hype. TSMC's fabs are the bottleneck all AI hardware passes through. Its yields set the ceiling on how many chips exist. Its capacity allocation decides who gets to build and who has to wait.
The AI industry's future depends on who can secure fab capacity at TSMC, and on whether the geopolitical conditions that let TSMC operate continue to hold.
## References
1. [TSMC lifts revenue forecast, pledges more capital spending to meet AI chip demand](https://www.reuters.com/world/asia-pacific/tsmc-set-post-50-quarterly-profit-jump-extend-record-earnings-on-insatiable-ai-2026-04-16/), Reuters, April 2026
2. [Strong ASML, TSMC forecasts signal AI spending boom is intact](https://www.reuters.com/business/strong-asml-tsmc-forecasts-signal-ai-spending-boom-is-intact-2026-04-16/), Reuters, April 2026
3. [TSMC's record quarter proves AI is still an industrial story](https://www.forbes.com/sites/renanaashkenazi/2026/04/16/tsmcs-record-quarter-proves-ai-is-still-an-industrial-story/), Forbes, April 2026
4. [TSMC confronts new contenders for chipmaking crown](https://www.reuters.com/commentary/breakingviews/tsmc-confronts-new-contenders-chipmaking-crown-2026-04-15/), Reuters, April 2026
5. [TSMC and ASML stock moves show sky-high investor hopes for chip sector](https://www.cnbc.com/2026/04/16/taiwan-semi-tsm-asml-stock-earnings-ai-chips.html), CNBC, April 2026
6. [2026 Global Semiconductor Industry Outlook](https://www.deloitte.com/us/en/insights/industry/technology/technology-media-telecom-outlooks/semiconductor-industry-outlook.html), Deloitte Insights
7. [TSMC AI chip demand: 2025 performance and 50% growth forecast to 2029](https://www.indexbox.io/blog/tsmc-sustains-ai-demand-growth-with-72-market-share-in-2025/), IndexBox
8. [TSMC shifts past 3nm to cement 2nm dominance, Samsung Electronics' catch-up faces headwinds](https://economy.ac/news/2026/01/202601286502), The Economy, January 2026
9. [Inside Intel's new Arizona fab, where the chipmaker's fate hangs in the balance](https://www.cnbc.com/2025/12/19/intel-aims-to-find-clients-and-catch-tsmc-with-new-chip-fab-in-arizona.html), CNBC, December 2025
10. [The looming Taiwan chip disaster that Silicon Valley has long ignored](https://www.nytimes.com/2026/02/24/technology/taiwan-china-chips-silicon-valley-tsmc.html), The New York Times, February 2026
11. [From vulnerabilities to resilience: Taiwan's semiconductor industry and geopolitical challenges](https://www.sciencedirect.com/science/article/abs/pii/S0308596125000485), Science Direct, 2025
12. [Taiwan's AI surge fuels global power, amid growing risks](https://www.dw.com/en/taiwans-ai-expansion-drives-global-influence-but-risks-are-ahead/video-76743772), DW
13. [Taiwan Strait tensions push countries to diversify semiconductor supply chains](https://thehilltoponline.com/2026/04/13/taiwan-strait-tensions-push-countries-to-diversify-semiconductor-supply-chains/), The Hilltop, April 2026
14. [TSMC vs Intel Foundry vs Samsung Foundry 2026](https://semiwiki.com/semiconductor-manufacturers/tsmc/366523-tsmc-vs-intel-foundry-vs-samsung-foundry-2026/), SemiWiki
