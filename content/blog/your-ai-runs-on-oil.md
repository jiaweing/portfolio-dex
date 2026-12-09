---
title: "Your AI runs on oil"
date: "2026-03-25"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

Everyone in AI talks about the compute bottleneck. Not enough GPUs, not enough VRAM, not enough cluster time. There's another bottleneck upstream that rarely comes up, and it's far harder to solve with engineering. It runs on fossil fuels, travels through one of the most contested waterways on the planet, and right now, it's under direct threat.
The Strait of Hormuz, a narrow passage between Iran and the Arabian Peninsula, carries roughly 20 million barrels of oil per day. That's about 20% of global petroleum consumption and 27% of all seaborne oil trade. It also handles around 20% of the world's liquefied natural gas shipments. When Iran announced the strait would be "completely closed" in response to U.S. threats against its power infrastructure, it put the physical supply chain behind every major AI system in the world at risk.
## The energy footprint of AI is enormous
The AI industry's appetite for electricity is growing faster than almost any other sector. U.S. data centers consumed 183 terawatt-hours of electricity in 2024, more than 4% of the country's total, roughly equivalent to the entire annual electricity demand of Pakistan. The IEA projects global data center electricity consumption will double to around 945 TWh by 2030.
These aren't abstract projections. OpenAI's Stargate data center will consume approximately 1.2 gigawatts of power, half the total peak load of El Paso Electric, the regional utility serving the project. The average hyperscale data center demands around 500 megawatts, enough to power 375,000 homes for a year. Goldman Sachs forecasts global power demand from data centers will increase 165% by the end of the decade compared with 2023. Deloitte estimates that AI data center power demand in the U.S. alone could grow more than thirtyfold by 2035, reaching 123 GW.
Training a single frontier model like GPT-4 required around 30 megawatts of sustained power. The next generation of models will need multiples of that. Every watt comes from somewhere, and right now, a significant share of that somewhere is fossil fuels.
## Where the power comes from
The conversation around AI energy often jumps straight to nuclear and renewables. Microsoft signed a 20-year power purchase agreement with Constellation Energy to restart the 835 MW Three Mile Island Unit 1 reactor, expected to come back online in 2028. Amazon Web Services signed a deal with Talen Energy for a 960 MW data center campus in Pennsylvania. Meta struck an agreement with Constellation to keep the Clinton Clean Energy Center in Illinois running past 2027.
These deals are real, but they're also years away from delivering power at scale. In the meantime, the grid runs on what's available. Natural gas accounts for a growing share of U.S. electricity generation, and data center operators are increasingly signing gas procurement deals directly. Atmos Energy announced a contract to provide 30 billion cubic feet per year to a data center with collocated gas-fired generation. S&P Global projects gas will comprise 29% of North American electricity demand by 2035.
And when the grid falters, data centers fall back on diesel. Backup diesel generators are standard equipment at virtually every facility. In June 2025, a heatwave in Virginia forced data centers to run on diesel generators for demand response. A substation fire in Loudoun County, the densest data center market in the world, sent facilities onto backup diesel power for over 24 hours. Nearby residents reported the sound of "planes landing constantly" and the smell of diesel fumes from a Walmart parking lot.
The nuclear and renewable future is coming, but the present runs on gas and diesel. Both of those depend on a global supply chain that is, at this very moment, under severe stress.
## The strait is not a distant abstraction
The Strait of Hormuz is more than an oil story. When Iran effectively closed it, it disrupted crude, refined fuels, and LNG simultaneously. Iranian missiles struck the Ras Laffan LNG terminal in Qatar, the world's largest, sending Brent crude above \$107 a barrel. Refineries across the Gulf have been damaged or shut down. Saudi Aramco closed its largest refinery at Ras Tanura after a drone strike. Bahrain's Bapco Energies Sitra refinery declared force majeure.
The Dallas Federal Reserve modeled it. Removing close to 20% of global oil supplies from the market during Q2 2026 is expected to raise WTI oil prices to \$98 per barrel and lower global real GDP growth by an annualized 2.9 percentage points. The head of the IEA called it a "major, major threat" to the global economy.
For AI, the effects cascade quickly. Natural gas prices spike alongside oil. Grid electricity costs rise. Diesel for backup generators gets more expensive and harder to source. Every link in the energy chain that keeps a GPU cluster running gets stretched thinner.

```mermaid
flowchart LR
  A["Strait of Hormuz closed"] --> B["Oil, refined fuels, LNG disrupted"]
  B --> C["Gas and diesel prices up"]
  C --> D["Grid and backup power cost more"]
  D --> E["Data center energy costs up"]
  E --> F["Higher inference and API prices"]
```
## Energy is the other chokepoint
The tech industry is already familiar with supply chain chokepoints. Chip export controls demonstrated how a single policy decision could reshape the global semiconductor market overnight. Energy is the same kind of vulnerability, but less visible and less discussed.
A frontier AI lab can spend billions on GPU clusters, negotiate priority access to the latest chips, and optimize every layer of their training stack. None of that matters if the electricity to run those chips becomes unreliable or prohibitively expensive. The most powerful cluster in the world is a very expensive room full of metal if the power goes out.
S&P Global has projected a copper supply deficit of up to 10 million metric tons by 2040, driven by AI infrastructure and accelerating defense spending. Copper is essential for power transmission, the wiring that connects generation to data centers. Even the physical infrastructure to deliver electricity is under strain.
The AI industry talks about scaling laws for compute. It needs to start thinking about scaling laws for energy, and the geopolitical risks that come with them.
## What happens to your API bill
The downstream effects aren't hypothetical. When energy costs spike, cloud providers absorb them temporarily, then pass them on. Data center operators with diversified energy sources and flexible logistics networks will weather disruptions better than those locked into single supply chains. But the broader market feels the impact.
If the Strait of Hormuz remains closed through Q2 2026, energy-intensive industries, including AI, face a sustained period of higher costs. Training runs get more expensive. Inference costs rise. The economics of offering AI services at current price points get harder to justify. That \$200/month API subscription assumes a stable energy supply chain behind it.
The firms best positioned for this are the ones already investing in energy resilience: diversified generation sources, long-term PPAs, on-site generation, and the logistics networks to reroute fuel supplies when primary routes are disrupted. The rest are exposed to a risk they may not have fully priced in.
## Energy is upstream of everything
AI doesn't run on the cloud. It runs on electricity. And a meaningful share of that electricity, directly or indirectly, runs on oil and gas that flows through some of the most geopolitically volatile corridors on Earth.
The industry's long-term bet on nuclear and renewables is the right one. But "long-term" means years, not months. In the short and medium term, a regional conflict thousands of miles from Silicon Valley can disrupt the energy supply chain that powers every major AI system on the planet.
Compute is a bottleneck. Chips are a bottleneck. But energy is the bottleneck upstream of all the others, and it's the one that no amount of algorithmic optimization can solve.
## References
1. International Energy Agency, "Strait of Hormuz Factsheet," February 2026: [https://www.iea.org/about/oil-security-and-emergency-response/strait-of-hormuz](https://www.iea.org/about/oil-security-and-emergency-response/strait-of-hormuz)
2. U.S. Energy Information Administration, "Amid regional conflict, the Strait of Hormuz remains critical oil chokepoint": [https://www.eia.gov/todayinenergy/detail.php?id=65504](https://www.eia.gov/todayinenergy/detail.php?id=65504)
3. Federal Reserve Bank of Dallas, "What the closure of the Strait of Hormuz means for the global economy," March 2026: [https://www.dallasfed.org/research/economics/2026/0320](https://www.dallasfed.org/research/economics/2026/0320)
4. Pew Research Center, "What we know about energy use at US data centers amid the AI boom," October 2025: [https://www.pewresearch.org/short-reads/2025/10/24/what-we-know-about-energy-use-at-us-data-centers-amid-the-ai-boom/](https://www.pewresearch.org/short-reads/2025/10/24/what-we-know-about-energy-use-at-us-data-centers-amid-the-ai-boom/)
5. International Energy Agency, "Energy demand from AI," November 2025: [https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai](https://www.iea.org/reports/energy-and-ai/energy-demand-from-ai)
6. Goldman Sachs Research, "AI to drive 165% increase in data center power demand by 2030," February 2025: [https://www.goldmansachs.com/insights/articles/ai-to-drive-165-increase-in-data-center-power-demand-by-2030](https://www.goldmansachs.com/insights/articles/ai-to-drive-165-increase-in-data-center-power-demand-by-2030)
7. Deloitte, "AI data centers jolt power demand," 2025: [https://action.deloitte.com/insight/4718/ai-data-centers-jolt-power-demand](https://action.deloitte.com/insight/4718/ai-data-centers-jolt-power-demand)
8. BloombergNEF, "Power for AI: Easier Said Than Built": [https://about.bnef.com/insights/commodities/power-for-ai-easier-said-than-built/](https://about.bnef.com/insights/commodities/power-for-ai-easier-said-than-built/)
9. S&P Global, "Data center grid-power demand to rise 22% in 2025, nearly triple by 2030," October 2025: [https://www.spglobal.com/energy/en/news-research/latest-news/electric-power/101425-data-center-grid-power-demand-to-rise-22-in-2025-nearly-triple-by-2030](https://www.spglobal.com/energy/en/news-research/latest-news/electric-power/101425-data-center-grid-power-demand-to-rise-22-in-2025-nearly-triple-by-2030)
10. RealClearMarkets, "AI Infrastructure Will Win U.S. the AI Race," Harry Richer, March 2026: [https://www.realclearmarkets.com/articles/2026/03/24/ai_infrastructure_will_win_us_the_ai_race_1171811.html](https://www.realclearmarkets.com/articles/2026/03/24/ai_infrastructure_will_win_us_the_ai_race_1171811.html)
11. S&P Global, "Hyperscaler procurement to shape US power investment": [https://www.spglobal.com/sustainable1/en/insights/special-editorial/hyperscaler-procurement-to-shape-us-power-investment](https://www.spglobal.com/sustainable1/en/insights/special-editorial/hyperscaler-procurement-to-shape-us-power-investment)
12. Bird & Bird, "Nuclear Project PPAs," 2025: [https://www.twobirds.com/en/insights/2025/nuclear-project-ppas](https://www.twobirds.com/en/insights/2025/nuclear-project-ppas)
13. Latitude Media, "The data center boom is a diesel generator boom": [https://www.latitudemedia.com/news/the-data-center-boom-is-a-diesel-generator-boom/](https://www.latitudemedia.com/news/the-data-center-boom-is-a-diesel-generator-boom/)
14. The Manila Times, "US, Iran threaten to hit power plants," March 2026: [https://www.manilatimes.net/2026/03/23/news/headlines-us-iran-threaten-to-hit-power-plants-mar-24-2026/2305765](https://www.manilatimes.net/2026/03/23/news/headlines-us-iran-threaten-to-hit-power-plants-mar-24-2026/2305765)
