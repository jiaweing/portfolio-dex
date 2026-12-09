---
title: "AI stole the internet from 2 billion people"
date: "2026-04-17"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Memory","Hardware","Data Centers","Economics","Pricing","Chips"]
---

Somewhere in a data center in Iowa, a rack of GPUs is chewing through high-bandwidth memory chips to train the next large language model. Somewhere in Lagos, a would-be first-time internet user is priced out of a smartphone because the memory inside it just got more expensive. These two facts are connected.
The GSMA, the global trade body representing over 1,000 mobile operators, just warned that the AI boom's appetite for memory chips is hindering efforts to bring 2.2 billion unconnected people online. The hardware that could bridge the digital divide is being consumed by data centers instead.
This is a structural reallocation of resources, not a temporary supply hiccup, and it shows who benefits from AI's rise and who pays.
## The numbers
An estimated 2.2 billion people, roughly a quarter of the global population, had no internet connection at all in 2025, according to the United Nations. Only 4% of them live in true connectivity blackspots where mobile coverage doesn't reach. The vast majority live within range of existing mobile networks but can't afford the devices to connect. The affordability problem is getting worse.
Data centers consumed around 50% of global DRAM production in 2025, up from 32% just five years earlier. By 2026, they're projected to take 70% of the world's memory chip supply. The three companies that dominate global memory production, Samsung, SK Hynix, and Micron, are racing to meet AI demand by shifting fabrication capacity toward high-bandwidth memory (HBM), the specialized chips that power AI accelerators and data center GPUs.
The problem is that producing HBM takes a lot of capacity. Manufacturing one bit of HBM effectively displaces several bits of conventional DRAM, the same commodity memory that goes into smartphones, laptops, routers, and the mobile infrastructure equipment that connects people to the internet.
Samsung hiked memory chip prices by up to 60% in late 2025. SK Hynix committed \$15 billion to expanding HBM production. Synopsys CEO Sassine Ghazi told CNBC the chip crunch will last through at least 2027. Micron's CEO echoed the forecast, saying markets will remain tight well past 2026.
Bloomberg called it a "historic shortage." Yahoo Finance called it RAMageddon.
## How AI is eating the supply chain
The global memory market is an oligopoly. Samsung, SK Hynix, and Micron collectively control the vast majority of DRAM production worldwide. When demand shifts in one direction, the entire market feels it.
Major technology companies are collectively spending roughly \$650 billion on AI-related infrastructure in 2026. Hyperscalers like Microsoft, Meta, and Google have locked in multi-year capacity reservations for future DRAM wafer output, effectively claiming chips before they're even manufactured.
Memory fabrication plants have finite capacity. Every wafer allocated to HBM for Nvidia's latest GPU is a wafer that doesn't produce the conventional DRAM that goes into a \$40 Android phone, a cellular base station, or a broadband router.
GSMA Director General Vivek Badrinath said: "It is a very tight situation" and "many manufacturers have reduced their efforts on low-end devices." The risk, he said, is that "there are fewer available low-end devices, which in Africa in particular is going to hurt. It is a serious issue."
The NCTA, the U.S. broadband industry's trade group, confirmed the downstream effects in an April 2026 report, warning that the memory shortage is already affecting the cost and availability of equipment needed to build and maintain high-speed networks in America.
IDC said: "What began as an AI infrastructure boom has now rippled outward, with tightening memory supply, inflating prices, and reshaping product and pricing strategies across both consumer and enterprise devices."
## The irony of "AI for everyone"
Silicon Valley's pitch for AI has always been democratization. AI will make information accessible to everyone. AI will be the great equalizer. AI will bring the benefits of technology to billions of people who currently lack access.
The supply chain says otherwise. The physical resources required to build AI, specifically the memory chips that make it run, are being pulled from the very infrastructure that connects people to the digital world in the first place.
The technology that promises to democratize knowledge is, through its hardware demands, gatekeeping access to the internet itself. You can't benefit from ChatGPT if you can't get online.
The value chain shows the trade-off.

```mermaid
flowchart LR
  F["Chip fabrication"] --> H["HBM"]
  F --> D["Conventional DRAM"]
  H --> G["AI accelerators"]
  G --> HS["Hyperscalers"]
  HS --> P["AI products for the already-connected"]
  D --> S["Smartphones and telecom equipment"]
  S --> M["Mobile operators"]
  M --> U["The 2.2 billion unconnected"]
```

The AI path is winning, and it's not close. With HBM expected to account for roughly 25% of total DRAM wafer production in 2026 and demand growing around 70% year-on-year, the squeeze on the DRAM path will only intensify.
The AI energy debate followed the same logic: data centers consuming growing shares of electricity, straining grids and raising costs for everyone else. That was energy. This is chips.
## A systems design failure
I'm not arguing that AI is bad or that we should stop building data centers. AI will likely create a lot of value, and some of it will eventually reach unconnected people. The problem is that we're building AI infrastructure without accounting for the effect on global connectivity.
It's a resource allocation failure. The market is working as designed: memory manufacturers are following the money, and the money is in AI. HBM has far higher margins than commodity DRAM. No rational manufacturer would choose to produce cheap phone memory when they can sell HBM at a premium.
Markets optimize for profit, not equity. When the resource is an input for both AI infrastructure and basic internet connectivity, the market's answer (give it all to AI) has human consequences.
The bottleneck is memory chips, not all semiconductors. Logic chips, processors, and other components have their own supply dynamics. But memory is the pinch point because the same fabrication lines produce both the high-end HBM that AI needs and the commodity DRAM that affordable devices and telecom equipment require. You can't easily separate the two supply chains.
## What's being done
Efforts to close the connectivity gap are working against the tide.
The GSMA announced partnerships in March 2026 to pilot \$40 smartphones in six African countries: Congo, Ethiopia, Nigeria, Rwanda, Tanzania, and Uganda. The goal is to prove that ultra-cheap 4G devices can bring tens of millions of people online. But even these efforts face headwinds from rising component costs.
Low-earth-orbit satellite networks are another potential backstop. SpaceX's Starlink, Amazon's upcoming Leo service (expected to launch mid-2026), and other operators are developing direct-to-device satellite connectivity that could bypass ground infrastructure entirely. The World Economic Forum estimates LEO satellites could bring high-speed internet to nearly three billion people without reliable connectivity.
Satellites are a longer-term play. They don't solve the device affordability problem, which is the primary barrier for most of the unconnected. You still need a phone to connect to a satellite.
The GSMA is pushing for policy interventions: tax relief on low-end devices, financing programs, and device recycling initiatives. Some analysts have suggested that chip manufacturers could be incentivized to maintain minimum production levels of commodity DRAM, similar to how pharmaceutical companies are sometimes required to produce essential medicines even when more profitable options exist.
None of these fixes the core tension. As long as AI demand for memory grows faster than total fabrication capacity expands, and capacity takes a minimum of two years to bring online, the squeeze on everything else will continue.
## The choice
Every memory chip that goes into an AI data center is a chip that doesn't go into a phone, a router, or a base station. Every dollar of fabrication capacity reserved for HBM is capacity unavailable for the commodity memory that affordable devices depend on.
The AI industry talks about building technology for everyone. "Everyone" currently excludes the 2.2 billion people who can't get online, and today's hardware choices are making their situation worse. If AI is supposed to be the great equalizer, its supply chain is doing the opposite.
## References
1. GSMA, via AFP, "AI-driven chip shortage slowing efforts to get world online" (April 15, 2026) [https://techxplore.com/news/2026-04-ai-driven-chip-shortage-efforts.html](https://techxplore.com/news/2026-04-ai-driven-chip-shortage-efforts.html)
2. Bloomberg, "AI Chip Manufacturing Demand Creates Historic Shortage" (March 8, 2026) [https://www.bloomberg.com/graphics/2026-ai-boom-memory-chip-shortage/](https://www.bloomberg.com/graphics/2026-ai-boom-memory-chip-shortage/)
3. Tom's Hardware, "Data centers will consume 70 percent of memory chips made in 2026" (January 18, 2026) [https://www.tomshardware.com/pc-components/ram/data-centers-will-consume-70-percent-of-memory-chips-made-in-2026-supply-shortfall-will-cause-the-chip-shortage-to-spread-to-other-segments](https://www.tomshardware.com/pc-components/ram/data-centers-will-consume-70-percent-of-memory-chips-made-in-2026-supply-shortfall-will-cause-the-chip-shortage-to-spread-to-other-segments)
4. Bloomberg Intelligence, via Yahoo Finance, "AI Memory Chip Crunch Emerges as Tech Spending Targets \$650 Billion in 2026" [https://finance.yahoo.com/news/ai-memory-chip-crunch-emerges-123826248.html](https://finance.yahoo.com/news/ai-memory-chip-crunch-emerges-123826248.html)
5. CNBC, "Memory chip shortage to last through 2027: Synopsys CEO" (January 26, 2026) [https://www.cnbc.com/2026/01/26/memory-chip-shortage-synopsys-lenovo-ai-data-centers.html](https://www.cnbc.com/2026/01/26/memory-chip-shortage-synopsys-lenovo-ai-data-centers.html)
6. Reuters, "Samsung hikes memory chip prices by up to 60% as shortage worsens" (November 14, 2025) [https://www.reuters.com/world/china/samsung-hikes-memory-chip-prices-by-up-60-shortage-worsens-sources-say-2025-11-14/](https://www.reuters.com/world/china/samsung-hikes-memory-chip-prices-by-up-60-shortage-worsens-sources-say-2025-11-14/)
7. AnySilicon, "SK hynix Commits \$15 Billion to Expand Advanced Memory Production" (February 25, 2026) [https://anysilicon.com/news/sk-hynix-commits-15-billion-to-expand-advanced-memory-production/](https://anysilicon.com/news/sk-hynix-commits-15-billion-to-expand-advanced-memory-production/)
8. NCTA, "A Growing Memory Chip Shortage Is Pressuring America's Digital Infrastructure" (April 13, 2026) [https://www.ncta.com/news/growing-memory-chip-shortage-pressuring-americas-digital-infrastructure](https://www.ncta.com/news/growing-memory-chip-shortage-pressuring-americas-digital-infrastructure)
9. IDC, "Global Memory Shortage Crisis: Market Analysis and the Potential Impact on the Smartphone and PC Markets in 2026" [https://www.idc.com/resource-center/blog/global-memory-shortage-crisis-market-analysis-and-the-potential-impact-on-the-smartphone-and-pc-markets-in-2026/](https://www.idc.com/resource-center/blog/global-memory-shortage-crisis-market-analysis-and-the-potential-impact-on-the-smartphone-and-pc-markets-in-2026/)
10. [Investing.com](http://Investing.com), "Why 2026 Marks a Structural Shift in Tech Economics" [https://www.investing.com/analysis/the-end-of-cheap-memory-why-2026-marks-a-structural-shift-in-tech-economics-200675634](https://www.investing.com/analysis/the-end-of-cheap-memory-why-2026-marks-a-structural-shift-in-tech-economics-200675634)
11. Rest of World, "Africa to pilot \$40 smartphones to close 4G digital divide" (March 16, 2026) [https://restofworld.org/2026/gsma-cheap-smartphone-africa/](https://restofworld.org/2026/gsma-cheap-smartphone-africa/)
12. Yahoo Finance, "AI's memory chip shortage is quietly taxing the entire..." (March 19, 2026) [https://finance.yahoo.com/sectors/technology/articles/ai-memory-chip-shortage-quietly-133000039.html](https://finance.yahoo.com/sectors/technology/articles/ai-memory-chip-shortage-quietly-133000039.html)
