---
title: "AI trained on your carbon footprint"
date: "2026-04-15"
lastEdited: "2026-04-29T12:40:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Data Centers","Cloud","Regulation","Economics","Models","LLMs","DeepSeek","Claude"]
---

Training a single AI model last year generated roughly as much carbon as 16,000 round-trip flights from San Francisco to New York. Running GPT-4o may consume enough water annually to meet the drinking needs of every person in Los Angeles and San Francisco combined. We talk endlessly about AI ethics in terms of bias and jobs, but almost never about the water bill.
What is the environmental cost of intelligence on demand?
## The numbers
Stanford's 2026 AI Index report has the figures. Grok 4's estimated training emissions reached 72,816 tons of CO₂ equivalent, roughly the same greenhouse gas output as driving 17,000 cars for a year. AI data center power capacity has risen to 29.6 gigawatts, comparable to what it takes to power the entire state of New York at peak demand. The cumulative power demand of all AI systems now rivals the national electricity consumption of Switzerland or Austria.
The trajectory is accelerating. Training emissions rose sharply over time: GPT-3 in 2020 produced approximately 588 tons of CO₂, GPT-4 in 2023 reached about 5,184 tons, and Llama 3.1 405B in 2024 hit roughly 8,930 tons. The latest frontier models dwarf all of these.

```mermaid
xychart-beta
  title "Training emissions (tons of CO2 equivalent)"
  x-axis ["GPT-3 (2020)", "GPT-4 (2023)", "Llama 3.1 405B (2024)"]
  y-axis "Tons CO2e" 0 --> 10000
  bar [588, 5184, 8930]
```

Water is the other hidden cost. A study published in Cell Reports Sustainability estimated that the carbon footprint of AI systems alone could be between 32.6 and 79.7 million tons of CO₂ emissions in 2025, while the water footprint could reach 312.5 to 764.6 billion liters. For perspective, that water figure is in the same range as the entire global annual consumption of bottled water. North American data centers used nearly 1 trillion liters of water in 2025, roughly equivalent to the annual demands of New York City.
U.S. data centers now account for about 4.4% of national electricity consumption, up from 1.9% in 2018. By 2028, that number could climb to 12%.
## The sustainability report paradox
The companies publishing glossy sustainability reports are the ones scaling compute exponentially.
Alphabet's 2026 capital expenditure guidance is \$175 to \$185 billion, more than double what it spent in 2025. Amazon is guiding close to \$200 billion. Meta sits in the \$115 to \$135 billion range. Microsoft runs at roughly \$145 billion annualized. Combined, the four hyperscalers expect spending approaching \$700 billion in 2026 alone.
Meta's 2025 environmental report showed water usage at sites it owned rose 51%, from 3,726 megaliters in 2020 to 5,637 megaliters in 2024. That figure doesn't include leased facilities or those under construction.
Meanwhile, investors are starting to push back. Reuters reported in April 2026 that shareholders are pressing Amazon, Microsoft, and Google for more detailed data on water and power use in their data centers. The gap between sustainability pledges and infrastructure spending is getting hard to paper over.
## The invisibility problem
The environmental cost of AI is hidden because it's distributed. A data center in Iowa uses the water. A user in Singapore gets the ChatGPT response. Out of sight, out of mind.
Large data centers can consume up to 5 million gallons of water per day, equivalent to the water use of a town of 10,000 to 50,000 people. But the person asking an AI to summarize a meeting or generate an image never sees that. There's no label on the response that says "this answer cost 0.26 milliliters of water and 0.24 watt-hours of energy," even though Google has now measured exactly those figures for a median Gemini text prompt.
Stanford's Foundation Model Transparency Index found that AI companies now average just 40 out of 100 on transparency, down from the previous year. Very few jurisdictions mandate data center or AI-specific energy or environmental transparency, creating what researchers in a recent study called "a global blind spot."
The Artificial Intelligence Environmental Impacts Act, introduced in the U.S. Congress, proposed requiring the EPA to study environmental impacts and NIST to develop a voluntary reporting system. But voluntary reporting for an industry spending \$700 billion on infrastructure is like asking the fox to count the chickens.
## Right-sizing the model to the task
We won't stop using AI, so the aim is to build and use it more responsibly.
Smaller models are one path. UNESCO has recognized small language models as a "cheaper, greener route into AI." They require less processing power, use less energy, can run on local devices, and may not need a cloud connection at all. Training a model with fewer than 10 billion parameters uses a fraction of the computational power required by frontier models, with corresponding reductions in carbon and water.
Efficiency gains are real when companies prioritize them. Google reported a 33x reduction in energy and 44x reduction in carbon for the median Gemini prompt compared to 2024. The Stanford AI Index noted that carbon emissions from models with the least efficient inference are over 10 times as high as those with the most efficient inference. DeepSeek's V3 models consume around 23 watts per medium-length prompt response, while Claude 4 Opus uses about 5 watts. The gap between efficient and inefficient is huge.
The "one agent, one job" philosophy, matching model capability to task complexity, is an environmental optimization as well as a cost one. There's no reason to route a simple text classification through a trillion-parameter model when a smaller, fine-tuned model will do the job with a fraction of the energy.
## What individual developers can do
If you're building with AI, you have more say than you think:
- **Use smaller models where possible.** Not every task needs a frontier model. A well-tuned small language model can handle specialized tasks with far lower energy costs.
- **Cache aggressively.** If the same query is going to produce the same result, store the answer instead of regenerating it.
- **Batch requests.** Consolidating API calls reduces the overhead of spinning up and cooling down compute resources.
- **Choose providers with renewable energy commitments.** Some data center regions run on significantly cleaner energy grids than others.
- **Measure what you use.** Tools exist for estimating the carbon cost of model training and inference.
Researchers at Cornell found that locating data centers in regions with lower water stress and improving cooling efficiency could slash water demands by about 52%. Combined with grid and operational best practices, total water reductions could reach 86%. Where AI runs matters as much as how it runs.
## Disclosure
Should AI companies be required to disclose environmental costs per API call? Google has done the math internally. It knows a median Gemini text prompt uses 0.24 watt-hours of energy, emits 0.03 grams of CO₂ equivalent, and consumes 0.26 milliliters of water. The measurement methodology exists. Other industries manage transparency fine. Food has ingredient labeling. Healthcare has side-effect disclosures. Cars have fuel economy ratings. AI can have the same: a carbon and water cost per inference, disclosed publicly, so users and businesses can make informed choices.
The AI industry sells itself as the great optimizer, capable of solving everything from climate modeling to drug discovery. An industry that can't optimize its own footprint has a credibility problem, and at \$700 billion in annual infrastructure spending the footprint is too big to wave away.
## References
1. [Stanford HAI, "Inside the AI Index: 12 Takeaways from the 2026 Report"](https://hai.stanford.edu/news/inside-the-ai-index-12-takeaways-from-the-2026-report)
2. [KQED, "Stanford Study: AI Experts Are Optimistic About AI. The Rest of Us … Not So Much"](https://www.kqed.org/news/12079472/stanford-study-ai-experts-are-optimistic-about-ai-the-rest-of-us-not-so-much)
3. [Cell Reports Sustainability, "The carbon and water footprints of data centers and what this could mean for artificial intelligence"](https://www.sciencedirect.com/science/article/pii/S2666389925002788)
4. [Reuters, "Alphabet says capital spending in 2026 could double, cloud business booms"](https://www.reuters.com/business/google-parent-alphabet-forecasts-sharp-surge-2026-capital-spending-2026-02-04/)
5. [CNBC, "Tech AI spending may approach \$700 billion this year"](https://www.cnbc.com/2026/02/06/google-microsoft-meta-amazon-ai-cash.html)
6. [Reuters, "Investors press Amazon, Microsoft and Google on water, power use in US data centers"](https://www.reuters.com/sustainability/boards-policy-regulation/investors-press-amazon-microsoft-google-water-power-use-us-data-centers-2026-04-06/)
7. [Google Cloud Blog, "Measuring the environmental impact of AI inference"](https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference/)
8. [IEEE Spectrum, "Stanford's AI Index for 2026 Shows the State of AI"](https://spectrum.ieee.org/state-of-ai-index-2026)
9. [Stanford Report, "Transparency in AI is on the decline"](https://news.stanford.edu/stories/2025/12/foundation-model-transparency-index-ai-companies-information)
10. [Cornell Chronicle, "Roadmap shows the environmental impact of AI data center boom"](https://news.cornell.edu/stories/2025/11/roadmap-shows-environmental-impact-ai-data-center-boom)
11. [UNESCO, "Small language models: A cheaper, greener route into AI"](https://www.unesco.org/en/articles/small-language-models-slms-cheaper-greener-route-ai)
12. [EESI, "Data Centers and Water Consumption"](https://www.eesi.org/articles/view/data-centers-and-water-consumption)
13. [Outlook Business, "Training Latest AI Models Emits 250x More Carbon Than an Average American in a Year"](https://www.outlookbusiness.com/news/training-latest-ai-models-emits-250x-more-carbon-emissions-than-an-average-american-in-a-year)
14. [The Conversation, "AI laws overlook environmental damage, here's what needs to change"](https://theconversation.com/ai-laws-overlook-environmental-damage-heres-what-needs-to-change-279047)
