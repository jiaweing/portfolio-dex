---
title: "The real chip war is packaging"
date: "2026-04-10"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

Everyone tells the chip war as a fabrication story. Who can print the smallest transistors? Which country controls the most advanced fabs? Meanwhile a quieter fight is deciding more, and it has nothing to do with how chips are designed or etched. It's about how they're put together.
Advanced packaging, connecting multiple chip dies into a single working unit, has become the real bottleneck in AI hardware. You can design the best silicon in the world. If you can't package it, it doesn't ship.
## What advanced packaging is
Traditional chips are monolithic: one slab of silicon that does everything. As chips got more complex, the industry moved to a "chiplet" model, where several smaller dies are made separately and then connected inside one package.
That's where TSMC's CoWoS (Chip on Wafer on Substrate) comes in. CoWoS puts chip dies and high-bandwidth memory (HBM) side by side on a silicon interposer, then mounts the whole thing on a substrate. It's what makes modern AI GPUs like Nvidia's H100, B100 and GB200 possible. Without it, these chips can't reach the performance AI training and inference need.
```mermaid
flowchart TD
  A[GPU compute die] --> C[Silicon interposer]
  B["High-bandwidth memory (HBM)"] --> C
  C --> D[Substrate]
  D --> E["Finished AI GPU (H100, B100, GB200)"]
```
There are other approaches. TSMC's 3DFabric platform includes SoIC for vertical 3D stacking and InFO for fan-out packaging. Intel has its own: EMIB (Embedded Multi-die Interconnect Bridge) uses tiny silicon bridges embedded in the substrate to connect chiplets, and Foveros does full 3D die stacking. These all ship in production hardware today.
## The bottleneck nobody saw coming
For years the semiconductor conversation was about transistor density and process nodes. Could TSMC hit 3nm? Would Intel catch up at 18A? While everyone watched fabrication, a different constraint quietly tightened.
TSMC's CoWoS capacity couldn't keep up. In late 2024, it was producing roughly 35,000 CoWoS wafers per month. Sounds like a lot until you learn Nvidia alone reserved most of it, and every other big AI chip customer, from Google's TPU team to Amazon's Trainium group to Broadcom's custom ASIC platform, fights over what's left.
So packaging has throttled GPU shipments, delayed product launches and sent hyperscalers scrambling for alternatives. The most advanced chips in the world were sitting in queues, waiting to be assembled.
## The scramble to scale
TSMC's answer is an aggressive expansion. It's targeting about 130,000 CoWoS wafers per month by late 2026, nearly four times its output in two years. New advanced packaging facilities are going up across Taiwan, in Zhunan, Chiayi, Taichung and Tainan, and existing fabs are being converted to CoWoS lines.
TSMC is also outsourcing part of the CoWoS workload. Estimates say 240,000 to 270,000 wafers a year will go to OSAT (Outsourced Semiconductor Assembly and Test) partners, mainly Amkor and SPIL. That frees TSMC's own capacity for the highest-margin, hardest work, like silicon interposer fabrication and front-end chip-on-wafer assembly, while partners do the substrate-level steps.
Demand still outruns supply. Analysts expect CoWoS capacity to stay tight through at least 2027, especially as next-generation HBM4 stacks go to 12 and 16 layers with hybrid bonding, which piles more complexity onto an already strained process.
## Intel enters the ring
Intel, which has struggled for years to get its foundry business going, is pitching its advanced packaging as a real alternative to TSMC.
In early April 2026, reports said Intel was in advanced talks with Google and Amazon to package their custom AI chips using EMIB and the newer EMIB-T. Intel's stock jumped over 23% on the news. Its packaging facility in Rio Rancho, New Mexico is being readied for production, and its Malaysia operations are growing.
The pitch is strong. EMIB-T, announced in mid-2025, promises better power efficiency and signal integrity between chiplets. And for U.S. customers worried about supply chain concentration, Intel offers what TSMC currently can't: domestic packaging at scale. With potential gross margins around 40%, packaging could get Intel's foundry to profitability well before its leading-edge wafer business catches up.
Elon Musk's SpaceX and Tesla have also reportedly picked Intel for custom chip packaging in Texas, more proof that people want alternatives to TSMC.
## The US angle
Packaging may be where CHIPS Act money matters most. Headlines chase new leading-edge fabs, but the quieter packaging investments could have more practical impact.
In January 2025, the U.S. Department of Commerce finalised \$1.4 billion in awards through the National Advanced Packaging Manufacturing Program (NAPMP), aimed squarely at building domestic advanced packaging capacity. The goal is simple: chips made in the U.S. should also be packaged in the U.S., instead of flying to Asia for assembly and flying back.
TSMC is building its first U.S. advanced packaging facilities in Arizona this year, next to its wafer fabs. Right now, even chips made at TSMC's Arizona fabs have to make a round trip to Taiwan for packaging before anyone can use them. Closing that loop at home is a precondition if the CHIPS Act's self-sustaining American supply chain is going to exist.
## Why this is the real chip war
Taiwan handles the vast majority of the world's advanced chip packaging. That's a single point of failure for the whole AI industry, and for every company and government betting on AI as a strategic capability.
Fabrication gets the attention because it's dramatic: extreme ultraviolet lithography, sub-3nm transistors, billion-dollar cleanrooms. But fabrication without packaging is an engine factory with no assembly line.
AI progress is bottlenecked by physical manufacturing, an atoms problem rather than a bits problem. The algorithms are ready. The chip designs are ready. The constraint is physically connecting tiny pieces of silicon with enough precision, bandwidth and thermal control to make them work as one system.
## For builders
If you build anything that depends on GPU compute, the packaging bottleneck hits you directly:
- **GPU supply stays tight.** Even with TSMC's expansion, demand grows faster than capacity. Plan your infrastructure around lead times.
- **The supply chain is diversifying.** Intel getting serious about packaging means TSMC won't have a monopoly forever. Watch for new options in 2026 and 2027.
- **Domestic packaging changes the math.** As U.S. capacity comes online, it could cut lead times and simplify logistics for North American customers.
- **The bottleneck will move.** As CoWoS scales, the next constraints are already showing: HBM supply, substrate materials, power delivery and cooling for ever-denser 3D assemblies.
## References
1. CNBC, "Nvidia snaps up AI chip packaging capacity as TSMC expands in U.S." (April 8, 2026) [https://www.cnbc.com/2026/04/08/tsmc-nvidia-advanced-packaging-intel.html](https://www.cnbc.com/2026/04/08/tsmc-nvidia-advanced-packaging-intel.html)
2. CNBC, "TSMC scrambles to bring advanced packaging to the U.S. as demand soars from the AI boom" (April 8, 2026) [https://www.cnbc.com/video/2026/04/08/nvidia-snaps-up-capacity-as-tsmc-and-intel-ramp-us-chip-packaging.html](https://www.cnbc.com/video/2026/04/08/nvidia-snaps-up-capacity-as-tsmc-and-intel-ramp-us-chip-packaging.html)
3. TSMC, "Advanced Packaging Services" [https://www.tsmc.com/english/dedicatedFoundry/services/advanced-packaging](https://www.tsmc.com/english/dedicatedFoundry/services/advanced-packaging)
4. Fusion Worldwide, "Inside the AI Bottleneck: CoWoS, HBM, and 2-3nm Capacity Constraints Through 2027" [https://www.fusionww.com/insights/inside-the-ai-bottleneck-cowos-hbm-and-2-3nm-capacity-constraints-through-2027](https://www.fusionww.com/insights/inside-the-ai-bottleneck-cowos-hbm-and-2-3nm-capacity-constraints-through-2027)
5. FinancialContent, "TSMC to Quadruple Advanced Packaging Capacity: Reaching 130,000 CoWoS Wafers Monthly by Late 2026" [https://markets.financialcontent.com/stocks/article/tokenring-2026-2-5-tsmc-to-quadruple-advanced-packaging-capacity-reaching-130000-cowos-wafers-monthly-by-late-2026](https://markets.financialcontent.com/stocks/article/tokenring-2026-2-5-tsmc-to-quadruple-advanced-packaging-capacity-reaching-130000-cowos-wafers-monthly-by-late-2026)
6. Global Semiconductor Research, "TSMC's CoWoS Capacity: Scaling Up, Outsourcing, and Shifting to Next-Gen Packaging" [https://globalsemiresearch.substack.com/p/tsmcs-cowos-capacity-scaling-up-outsourcing](https://globalsemiresearch.substack.com/p/tsmcs-cowos-capacity-scaling-up-outsourcing)
7. Tom's Hardware, "Intel reportedly in talks with Google and Amazon over advanced packaging" (April 7, 2026) [https://www.tomshardware.com/tech-industry/semiconductors/intel-reportedly-in-talks-with-google-and-amazon-over-advanced-packaging](https://www.tomshardware.com/tech-industry/semiconductors/intel-reportedly-in-talks-with-google-and-amazon-over-advanced-packaging)
8. WIRED, "The Ridiculously Nerdy Intel Bet That Could Rake in Billions" [https://www.wired.com/story/why-chip-packaging-could-decide-the-next-phase-of-the-ai-boom/](https://www.wired.com/story/why-chip-packaging-could-decide-the-next-phase-of-the-ai-boom/)
9. Simply Wall St / Yahoo Finance, "Intel (INTC) Is Up 23.3% After Advancing AI Chip Packaging Talks With Google and Amazon" (April 7, 2026) [https://finance.yahoo.com/markets/stocks/articles/intel-intc-23-3-advancing-051234562.html](https://finance.yahoo.com/markets/stocks/articles/intel-intc-23-3-advancing-051234562.html)
10. TrendForce, "Intel Advanced Packaging Reportedly Gains Traction vs. TSMC as Google, Amazon Weigh EMIB Adoption" (April 7, 2026) [https://www.trendforce.com/news/2026/04/07/news-intel-advanced-packaging-reportedly-gains-traction-vs-tsmc-as-google-amazon-weigh-emib-adoption/](https://www.trendforce.com/news/2026/04/07/news-intel-advanced-packaging-reportedly-gains-traction-vs-tsmc-as-google-amazon-weigh-emib-adoption/)
11. U.S. Department of Commerce, "\$1.4 Billion in Final Awards to Support the Next Generation of U.S. Semiconductor Advanced Packaging" (January 16, 2025) [https://www.commerce.gov/news/press-releases/2025/01/us-department-commerce-announces-14-billion-final-awards-support-next](https://www.commerce.gov/news/press-releases/2025/01/us-department-commerce-announces-14-billion-final-awards-support-next)
12. NIST, "National Advanced Packaging Manufacturing Program" [https://www.nist.gov/chips/research-development-programs/national-advanced-packaging-manufacturing-program](https://www.nist.gov/chips/research-development-programs/national-advanced-packaging-manufacturing-program)
