---
title: "$725B and no one knows why"
date: "2026-05-04"
lastEdited: "2026-05-03T08:24:00.000Z"
tags: ["Business"]
tagColors: {"Business":"red"}
postTags: ["Data Centers","Cloud","GPU","Chips","Economics","Bubble","Startups","Fundraising","OpenAI","Anthropic","DeepSeek","Google","Microsoft","Meta","Regulation"]
---

In the first quarter of 2026, Microsoft, Alphabet, Amazon and Meta reported more than \$130 billion in capital expenditures. One quarter. Their full-year projections: Amazon at \$200 billion, Microsoft at \$190 billion, Alphabet at \$175 to \$185 billion, Meta at \$125 to \$145 billion, and Oracle at \$50 billion. That adds up to somewhere between \$700 and \$725 billion in 2026 alone, and Bank of America and Evercore already expect it to pass \$1 trillion in 2027.
Private equity is piling in too, financing purpose-built data centers and power plants. Morgan Stanley estimates tech companies will spend \$2.9 trillion on chips, servers and data center infrastructure between 2025 and 2028. Goldman Sachs projects \$765 billion in annual AI capex in 2026, rising to \$1.6 trillion by 2031.
The revenue to justify this doesn't exist yet. This is either the greatest infrastructure bet in history or the most expensive act of faith since the dot-com fiber buildout.
## The raw numbers
Two years ago, combined hyperscaler capex was about \$200 billion. In 2025 it hit \$400 billion. Now it's approaching \$725 billion. That's a vertical line.
This spending is bigger than the railroad boom, the interstate highway system and the Apollo program. AI capex has overtaken the U.S. consumer as the main driver of economic growth, accounting for 1.1% of GDP growth in the first half of 2025 according to JP Morgan estimates. Since ChatGPT launched in November 2022, AI-related stocks have driven 75% of S&P 500 returns, 80% of earnings growth and 90% of capital spending growth.
Every hyperscaler tells the same story. They say they're short on supply, not demand. Microsoft says Azure could have grown faster with more data center capacity. Meta's CFO Susan Li admits the company has "continued to underestimate our compute needs." Satya Nadella says Microsoft is investing so it can handle "exponential" improvements in AI systems.
Investors aren't fully buying it. Google, Amazon, Microsoft and Meta all sold off after their Q1 2026 earnings calls. The Times called the combined spend the "greatest capital misallocation in history." Meta fell 8% despite revenue growth, and Jefferies analysts wrote that it "likely remains in the penalty box pending clearer capex ROI."
## We've seen this before
The late-1990s telecom bubble is the closest historical parallel. Depending on which half of the story you look at, it's reassuring or terrifying.
Telecom companies poured hundreds of billions into fiber optic networks, sure that bandwidth demand would grow forever. They were right about the demand, eventually. They were badly wrong about the timing. When the bubble burst, 90% of the fiber went dark. Twenty-three telecom companies went bankrupt. Half a million people lost their jobs. The Dow Jones communication technology index fell 86%. About \$2 trillion in market capitalization vanished.
Then the twist. That "wasted" infrastructure became the physical base the modern internet was built on. YouTube, Netflix, Facebook, the whole streaming economy ran on fiber laid by companies that went bust. The overcapacity took a decade to absorb, then underpinned something far bigger than anyone in 1999 imagined.
The AI buildout looks a lot like it. Huge capex that current adoption can't justify, concentrated in a handful of companies, driven by the belief that something enormous is coming even though nobody can say exactly what.
## The Jevons paradox argument
The bull case leans on a 160-year-old economics idea. In 1865, British economist William Stanley Jevons found that more efficient coal engines increased total coal consumption. Make a resource cheaper to use and people use more of it.
When DeepSeek showed its R1 reasoning model could rival leading models at a fraction of the cost, Nvidia's share price fell 17% in a single day and lost roughly \$600 billion in market value. The logic seemed simple. Cheaper models need fewer GPUs.
Satya Nadella responded by posting the Jevons paradox Wikipedia page. "As AI gets more efficient and accessible," he wrote, "we will see its use skyrocket, turning it into a commodity we just can't get enough of."
The data partly backs him. The inference market went from almost nothing to \$106 billion by 2025, with \$255 billion forecast for 2030. Cheaper tokens don't cut spending. They open up new uses. Every employee with an AI assistant, every automated workflow, every agent pipeline generates tokens that land on GPUs. Gartner predicts over 90% cost reduction in frontier model inference by 2030, and also predicts 40% of AI agent projects will be cancelled over cost overruns. Both can be true. Cheaper inference makes bigger projects possible, and bigger projects routinely underestimate how much they'll consume.
Jevons has limits, though. It only works when demand is elastic, when cheaper access does open new applications. The open question is whether enterprise AI demand is that elastic yet, or whether most companies are still experimenting with no clear ROI.
## Who is the customer?
This is where it gets uncomfortable. Enterprise adoption is early, and the revenue numbers are murkier than they look.
BCG's 2025 research found only 5% of companies get AI value at scale, while 60% report little or no material value despite heavy investment. A 2026 survey found 79% of organizations struggle to adopt AI, up by double digits from the year before, and 54% of C-suite executives admit adopting AI is "tearing their company apart." Cast AI found most companies use just 5% of their GPU capacity, overbuying out of FOMO rather than demand.
Then there's circular financing. Bloomberg has mapped the web of deals where suppliers, customers and investors are the same companies. Microsoft invests \$13 billion in OpenAI, which becomes a big customer of Microsoft's cloud. Amazon invests up to \$25 billion in Anthropic, which commits to spending over \$100 billion on Amazon's cloud over the next decade. Microsoft and Nvidia invest \$15 billion in Anthropic, which uses their chips and cloud capacity. Cloud credits go to startups who "pay" for compute from the same companies that invested in them.

```mermaid
flowchart LR
    MS[Microsoft] -->|"$13B investment"| OAI[OpenAI]
    OAI -->|"cloud spending"| MS
    AMZ[Amazon] -->|"up to $25B investment"| ANT[Anthropic]
    ANT -->|"$100B+ cloud commitment"| AMZ
    MSNV["Microsoft + Nvidia"] -->|"$15B investment"| ANT
    ANT -->|"chips and cloud"| MSNV
```

One Wall Street analysis said much of today's "AI revenue" is cloud credits recycled between Big Tech companies. So how much of the growth is organic demand from real end users, and how much is the industry paying for its own consumption? If the recycled capital dries up before these startups can stand on their own, the contraction could spread across the whole S&P 500.
## The power bottleneck
Even if demand shows up, power could throttle everything.
Data centers now compete with cities for electricity. The IEA reports data center electricity use jumped 17% in 2025, with AI-focused facilities growing faster. A typical hyperscale data center uses 100 megawatts, as much as 100,000 households. Goldman Sachs Research expects data center power demand to grow about 50% to 92 gigawatts by 2027.
The grid can't keep up. In northern Virginia, the world's largest data center market, a voltage fluctuation in July 2024 knocked 60 data centers offline at once and forced a 1,500-megawatt emergency adjustment to avoid cascading outages. Residential electricity prices rose 7.1% in 2025, more than double inflation. Near some data center clusters, wholesale electricity costs are up 267% over five years.
Of the 16 gigawatts of data center capacity in the 2026 pipeline, only 5 gigawatts is under construction. The gap between announced and steel-in-the-ground is huge. An estimated 30 to 50% of planned 2026 data centers are expected to slip or be cancelled. The constraint now is megawatts, more than capital or chips.
Legislators are starting to react. Several 2026 proposals aim to stop ratepayers from carrying the cost of data center power demand. If utilities and regulators push back on new connections, the buildout slows no matter how much money the hyperscalers spend.
## What happens to startups when the music stops
The spending spree has given AI startups subsidized abundance. Google offers up to \$350,000 in cloud credits to early-stage companies. AWS, Azure and OpenAI run similar programs. The startup world is built on the assumption that compute stays cheap and available.
That assumption depends on the current spending race. If capex is cut, or even flattens, subsidized API pricing could disappear overnight. Startups whose unit economics rely on below-cost inference would get repriced fast.
Meta is already making the trade-off openly. Mark Zuckerberg told employees the company has "two major cost centers: compute infrastructure and people-oriented things," and with more money going to AI hardware, there's less for headcount. Meta cut 8,000 jobs in 2026 to fund its infrastructure expansion, and Zuckerberg wouldn't rule out more. Across the industry, over 150,000 AI-related layoffs have been tracked in 2026 so far, with projections of 265,000 by year-end.
So the buildout is being paid for partly with jobs. Companies are spending because they believe AI will produce more value than the people it replaces. If that's wrong, or the timing is off by even a few years, the human cost will be enormous.
## The FOMO equilibrium
The simplest explanation may be the most honest one. Every company is spending because it's afraid not to.
The European Central Bank's Financial Stability Review said AI equity valuations may be driven by fear of missing out. Howard Marks of Oaktree Capital wrote that FOMO "tends to have a bad reputation, but it's sometimes a healthy instinct. After all, none of us wants to miss out on a once-in-a-lifetime chance to build the future."
That makes for a strange equilibrium. Nobody can slow down, because if AI is as big as promised, being two years behind on infrastructure could be fatal. Being wrong about spending is expensive. Being wrong about not spending might be worse. So everyone keeps writing checks.
Man Group put it well in a February 2026 analysis: "AI technology is transformative and here to stay. But the inflated financial architecture supporting it may be unsustainable." The winners, it argued, will be those who solve AI's underlying economic problems. The losers will be those who made money off the temporary imbalances of the buildout.
## Both can be true
It would be satisfying to call this a bubble and move on. Or to call it justified and stop worrying. Both can be true at once.
The telecom parallel says today's infrastructure will eventually get used, probably for things we can't imagine yet. The fiber that went dark in 2001 eventually carried Netflix and Zoom. The data centers going up in 2026 may end up powering AI that changes medicine, science and daily life enough to make this spending look modest.
It also says the builders may not be the ones who benefit. Investors and workers caught in the bust paid a real price that the long-term story doesn't erase. Timing matters. Overcapacity matters. And the circular financing holding up today's revenue numbers is fragile.
AI is obviously important. The \$725 billion question is whether this is the right amount of infrastructure, built at the right time, paid for the right way. Right now nobody can answer that with any confidence.
The biggest capital allocation decision in corporate history is being made on faith.
## References
1. [Big Tech Is Spending up to \$725 Billion on AI This Year](https://www.businessinsider.com/big-tech-earnings-microsoft-ai-investment-capex-plan-2026-4), Business Insider
2. [A.I. Spending Sets a Record, With No End in Sight](https://www.nytimes.com/2026/04/29/technology/ai-spending-tech-data-centers.html), The New York Times
3. [AI boom: Big Tech capital expenditures now seen topping \$1 trillion in 2027](https://www.cnbc.com/2026/04/30/ai-boom-big-tech-capital-expenditures-now-seen-topping-1-trillion-in-2027-.html), CNBC
4. [Big Tech will spend nearly \$700 billion on AI this year](https://fortune.com/2026/04/30/big-tech-hyperscalers-will-spend-700-billion-on-ai-infrastructure-this-year-with-no-clear-end-in-sight-eye-on-ai/), Fortune
5. [Tracking Trillions: The Assumptions Shaping the Scale of the AI Build-Out](https://www.goldmansachs.com/insights/articles/tracking-trillions-the-assumptions-shaping-scale-of-the-ai-build-out), Goldman Sachs
6. [Big Tech Strikes Gold With AI, but at a Steep Cost](https://www.wsj.com/tech/ai/big-tech-strikes-gold-with-ai-but-at-a-steep-cost-f6d82a22), The Wall Street Journal
7. [Tech titans fuel bubble fears with \$725bn budget for AI](https://www.thetimes.com/business/companies-markets/article/big-four-tech-giants-fuel-bubble-fears-725bn-budget-ai-9qtv3dl72), The Times
8. [Big Tech Promised \$650 Billion in Data Centers. Most of It Isn't Being Built](https://bricks-bytes.com/blog/the-data-center-disconnect/), Bricks & Bytes
9. [Does circularity in AI deals warn of a bubble?](https://am.jpmorgan.com/us/en/asset-management/adv/insights/market-insights/market-updates/on-the-minds-of-investors/does-circularity-in-ai-deals-warn-of-a-bubble/), JP Morgan Asset Management
10. [A Guide to the Circular Deals Underpinning the AI Boom](https://www.bloomberg.com/graphics/2026-ai-circular-deals/), Bloomberg
11. [The AI boom's reliance on circular deals](https://www.cainz.org/14237/), Cainz
12. [Why the AI world is suddenly obsessed with a 160-year-old economics paradox](https://www.npr.org/sections/planet-money/2025/02/04/g-s1-46018/ai-deepseek-economics-jevons-paradox), NPR
13. [The Inference Cost Paradox: Why Your AI Bill Goes Up as Models Get Cheaper](https://tianpan.co/blog/2026-04-14-the-inference-cost-paradox)
14. [This Is How the AI Bubble Bursts](https://insights.som.yale.edu/insights/this-is-how-the-ai-bubble-bursts), Yale Insights
15. [The AI Bubble: Hidden Risks and Opportunities](https://www.man.com/insights/the-ai-bubble), Man Group
16. [Why enterprise AI still isn't delivering financial returns](https://www.cfo.com/news/why-enterprise-ai-still-isnt-delivering-financial-returns/818577/), [CFO.com](http://CFO.com)
17. [Enterprise AI adoption in 2026](https://writer.com/blog/enterprise-ai-adoption-2026/), Writer
18. [Data centre electricity use surged in 2025](https://www.iea.org/news/data-centre-electricity-use-surged-in-2025-even-with-tightening-bottlenecks-driving-a-scramble-for-solutions), International Energy Agency
19. [AI, Data Centers, and the U.S. Electric Grid: A Watershed Moment](https://www.belfercenter.org/research-analysis/ai-data-centers-us-electric-grid), Belfer Center, Harvard Kennedy School
20. [AI Data Centers Are Sending Power Bills Soaring](https://www.bloomberg.com/graphics/2025-ai-data-centers-electricity-prices/), Bloomberg
21. [Companies are hoarding AI compute because of FOMO](https://www.businessinsider.com/companies-hoarding-unused-ai-compute-cast-ai-report-kubernetes-2026-4), Business Insider
22. [Is It a Bubble?](https://www.oaktreecapital.com/insights/memo/is-it-a-bubble), Oaktree Capital
23. [The Great Telecom Implosion](https://www.princeton.edu/~starr/articles/articles02/Starr-TelecomImplosion-9-02.htm), Paul Starr, The American Prospect
24. [Seeing Double: An AI Bubble?](https://www.richmondfed.org/research/national_economy/macro_minute/2025/seeing_double_an_ai_bubble), Federal Reserve Bank of Richmond
25. [Mark Zuckerberg says Meta is cutting 8,000 jobs to pay for AI infrastructure](https://www.tomshardware.com/tech-industry/big-tech/mark-zuckerberg-says-meta-is-cutting-8000-jobs-to-pay-for-ai-infrastructure), Tom's Hardware
