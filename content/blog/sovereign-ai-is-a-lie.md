---
title: "Sovereign AI is a lie"
date: "2026-04-09"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Business"]
tagColors: {"Business":"red"}
postTags: []
---

Every government wants sovereign AI. The AI Alliance just launched Project Tapestry to build "collaborative foundations for open and sovereign AI." India announced \$200 billion in AI infrastructure investment. The EU is pouring €200 billion into its AI Continent Action Plan. France, the UAE, South Korea, and Singapore are all racing to build national AI capabilities.
The pitch is to own your AI stack, control your data and secure your future. The dependency chain tells a different story. The chips are American. The cloud is American. The architectures are American. "Sovereign AI" is less a technical reality than a political brand, and most governments don't want to admit the gap.
## What sovereign AI means
McKinsey defines sovereign AI along four dimensions: territorial (where data and compute physically reside), operational (who manages and secures them), technological (who owns the underlying stack and IP), and legal (which jurisdiction governs access and compliance). The Brookings Institution frames it as "a spectrum of strategies to enhance a country's capacity to make independent decisions about critical AI infrastructure," rather than literal self-sufficiency.
Almost no country is pursuing full autarky. What most governments mean when they say "sovereign AI" is some combination of data residency requirements, locally hosted cloud infrastructure, and the ability to fine-tune models on domestic data. That is a far cry from owning the full stack.
But the rhetoric rarely makes this distinction. When politicians say "sovereign AI," they imply independence. When the supply chain says otherwise, the gap between narrative and reality becomes a problem.
## The dependency chain
Start at the bottom of the stack with chips. Nvidia holds approximately 80% of the AI accelerator market. Every country building "sovereign" AI infrastructure is, almost without exception, doing it on Nvidia GPUs. South Korea's sovereign cloud runs on over 250,000 Nvidia GPUs. India's Reliance Industries is building multi-gigawatt data centers in Gujarat, powered by Nvidia hardware. Even the AI Alliance's Project Tapestry, which aims to enable distributed training of frontier open models, will run on hardware designed in Santa Clara and fabricated in Taiwan by TSMC.
Amazon and Google are developing custom silicon, with AWS deploying over 500,000 Trainium chips and Google rolling out its seventh-generation TPU Ironwood. But these alternatives remain concentrated within US hyperscalers. They do not solve the sovereignty problem. They shift the dependency from one American company to another.
Move up to cloud infrastructure. A recent study of 775 non-US data center projects found that US companies served as operators for 18% of those projects, but accounted for 48% of total data center investment and 56% of AI investment. AWS, Microsoft Azure, and Google Cloud dominate the operational layer of "sovereign" compute worldwide. Amazon's European Sovereign Cloud is governed by a European board and staffed by European employees, but it is still Amazon's infrastructure. The Council on Foreign Relations noted that such quasi-sovereign solutions "may be the closest our allies come to true digital sovereignty."
Then there are the models. The Transformer architecture was invented at Google. The most capable foundation models come from US companies (OpenAI, Anthropic, Google, Meta) or, increasingly, Chinese labs (DeepSeek, Alibaba's Qwen). A country can fine-tune an open-weight model on local data, but the base model, the architecture, and the training methodology all originate elsewhere.
The dependency sits at every layer.

```mermaid
flowchart TD
  A["Chips: Nvidia holds about 80% of accelerators"] --> B["Cloud: US firms hold 48% of non-US data center investment"]
  B --> C["Models: Transformer from Google, top models from US and Chinese labs"]
  C --> D["Sovereign AI claim"]
```
## The sovereign internet precedent
Countries have tried to claim sovereignty over a technology stack they do not control before. The "sovereign internet" attempts by Russia and China are the parallel.
China's Great Firewall, launched in 1998, is the most successful example of digital sovereignty in practice. It blocks foreign websites, mandates domestic alternatives, and gives Beijing extensive control over information flows. But it required decades of investment, a massive censorship apparatus, and the development of an entire parallel set of services (Baidu for Google, WeChat for everything else). Even then, China's tech giants still depend on foreign semiconductor equipment, with ASML's lithography machines remaining irreplaceable.
Russia's Sovereign Internet Law, passed in 2019, aimed to create a similar capability. The results have been mixed at best. Russia has developed domestic alternatives like VKontakte and Yandex, and has implemented deep packet inspection across its internet infrastructure. But the economic cost has been significant, with internet shutdowns alone reportedly costing the Russian economy \$250 million per month. The Henry Jackson Society noted that Russia's sovereign internet may ironically reduce the Kremlin's control, as frustrated citizens revert to cash and offline activity to escape surveillance.
Partial sovereignty is achievable, but at enormous cost, and it never eliminates the underlying dependencies. China can censor the internet, but it cannot make its own EUV lithography machines. Russia can filter traffic, but it cannot build competitive cloud infrastructure. Sovereignty over a technology stack you did not invent is, at best, a managed dependency.
## The open-source angle
Open-weight models are the most realistic path to something resembling AI sovereignty, and everyone knows it.
Meta's Llama, Google's Gemma, Mistral's models, Alibaba's Qwen, and DeepSeek have made frontier-capable AI freely available for download, fine-tuning, and deployment. The Linux Foundation's survey found that 82% of organizations are already developing customized AI solutions to maintain control over their capabilities. CNBC reported that experts see open-source models and cloud computing as key enablers for countries building sovereign AI environments.
Project Tapestry goes further, proposing a federated training platform where participants can help build a shared open foundation model while retaining the ability to create sovereign derivative models tailored to their own needs. Yann LeCun, appointed as the project's Chief Science Advisor, has long argued that open models are essential for preventing AI concentration.
But open-weight is not open-stack. You can download Llama and fine-tune it on your own data, but you still need Nvidia GPUs to run inference at scale. You still need cloud infrastructure to serve it. You still need the electrical grid capacity to power it. The model layer is where sovereignty is most achievable, and even there you are building on architectures and training techniques developed by a handful of US and Chinese labs.
Open source reduces lock-in. It does not remove dependency.
## Who benefits from the narrative
If sovereign AI is more aspiration than reality, who benefits from maintaining the fiction?
Nvidia, for one. Jensen Huang has been the most effective evangelist for sovereign AI, describing it as a "five-layer cake" spanning energy, chips, computing infrastructure, AI models, and applications. Every layer of that cake requires Nvidia hardware. The company has signed sovereign AI partnerships with South Korea, India, Japan, and dozens of other countries. Sovereign AI is, in practice, Nvidia's most effective sales pitch.
US hyperscalers benefit too. AWS, Azure, and Google Cloud are rolling out "sovereign cloud" offerings that meet local compliance requirements while keeping the operational layer firmly under American control. They get to sell the same infrastructure twice, once as a global product and again as a localized, sovereignty-compliant variant.
Local consultancies and system integrators benefit from the complexity. Every sovereign AI initiative needs local partners to handle regulatory requirements, manage data residency, and integrate with government systems. The more complex the sovereignty requirements, the more consulting revenue they generate.
And politicians benefit from the narrative itself. "We are building sovereign AI" signals technological ambition and national security awareness, whether or not the reality matches the rhetoric.
## Singapore as a case study
Singapore is perhaps the most honest example of a small nation facing the sovereign AI contradiction.
Six million people, no natural resources, a land area smaller than most major cities, and zero chip fabrication capacity. Singapore cannot build a sovereign AI stack in any meaningful sense. It knows this, and its strategy reflects that honesty.
The National AI Strategy 2.0, launched in 2023, does not promise independence. It promises relevance. The strategy has three shifts: from opportunity to necessity, from local to global, and from narrow applications to broad capability building. In early 2026, the government committed over S\$1 billion to the National AI Research and Development Plan, funding public-sector AI research through 2030.
On governance, Singapore has been pragmatic. The Model AI Governance Framework is voluntary, industry-friendly, and built around principles of explainability and human-centricity. AI Verify, an open-source governance testing toolkit, lets companies assess their systems against international standards without the punitive compliance costs of the EU AI Act. In January 2026, Singapore published the world's first governance framework for agentic AI, addressing autonomous systems that can reason and act independently.
But Singapore remains deeply US-dependent. Its data centers run on American hardware. Its cloud infrastructure is operated by American hyperscalers. Google expanded its AI investments in Singapore in February 2026. The government's own deployment of agentic AI in the public sector runs on Google's air-gapped cloud.
Singapore practises strategic dependency management rather than sovereign AI, and it might be the most realistic model for most countries. Rather than pretending to own the full stack, Singapore focuses on what it can control: governance frameworks, talent density, regulatory clarity, and regional connectivity. It accepts the dependency and works to minimize the risks.
## What matters
The real question is which layers of the stack a nation must control, which it can safely rent, and which it should share, not "sovereign AI" versus "dependent AI."
Data residency has real value. Keeping sensitive government and citizen data within national borders, subject to domestic law, is a legitimate and achievable goal. Local fine-tuning matters too. A model trained on local languages, cultural context, and domain-specific data serves its users better than a generic global model.
But pretending that data residency and fine-tuning equal sovereignty is misleading. The compute layer, the chip layer, and the cloud operations layer remain concentrated in a handful of American and, to a lesser extent, Chinese companies. That concentration is a structural feature of the AI industry, not a temporary condition.
The countries that handle this best will be the ones that drop the sovereignty theater and focus on practical resilience: diversifying suppliers where possible, investing in open-source ecosystems, building governance frameworks that attract investment, and maintaining the talent base needed to adapt as the technology evolves.
Sovereign AI, as politicians use the term, is a lie. Strategic AI capability, built on honest assessments of dependency and realistic investments in the layers that matter, is achievable.
## References
1. McKinsey, "Sovereign AI: Building ecosystems for strategic resilience and impact" (2025), [mckinsey.com](http://mckinsey.com)
2. Brookings Institution, "Is AI sovereignty possible? Balancing autonomy and interdependence" (2026), [brookings.edu](http://brookings.edu)
3. AI Alliance, "Project Tapestry: Collaborative Foundation for Open and Sovereign AI" (April 2026), [prnewswire.com](http://prnewswire.com)
4. HPC Wire, "AI Alliance Announces Project Tapestry and Appoints Yann LeCun as Chief Science Advisor" (April 2026), [hpcwire.com](http://hpcwire.com)
5. [TechPolicy.Press](http://TechPolicy.Press), "Rethinking Sovereign AI as Strategy" (2026), [techpolicy.press](http://techpolicy.press)
6. Rest of World, "The myth of sovereign AI: Countries rely on U.S. and Chinese tech" (September 2025), [restofworld.org](http://restofworld.org)
7. Council on Foreign Relations, "The AI Sovereignty Paradox at Home and Abroad" (2026), [cfr.org](http://cfr.org)
8. Lawfare, "The Sovereignty Gap in U.S. AI Statecraft" (2026), [lawfaremedia.org](http://lawfaremedia.org)
9. Nvidia, "National Transformation With Sovereign AI" (2026), [nvidia.com](http://nvidia.com)
10. Forbes, "How Countries Are Building Their Sovereign AI Ecosystems" (March 2026), [forbes.com](http://forbes.com)
11. IDC, "The high cost of sovereignty in the age of AI" (2026), [idc.com](http://idc.com)
12. CNBC, "As nations build sovereign AI, open-source models and cloud computing can help" (July 2025), [cnbc.com](http://cnbc.com)
13. Linux Foundation, "The Essential Role of Open Source in Sovereign AI" (October 2025), [linuxfoundation.org](http://linuxfoundation.org)
14. The Parliament Magazine / DigitalEurope, "€31bn cost on Europe's Innovators: why the AI Act is backfiring" (2025), [theparliamentmagazine.eu](http://theparliamentmagazine.eu)
15. Singapore Smart Nation, "National AI Strategy" (2023), [smartnation.gov.sg](http://smartnation.gov.sg)
16. IMDA, "Singapore Launches New Model AI Governance Framework for Agentic AI" (January 2026), [imda.gov.sg](http://imda.gov.sg)
17. Henry Jackson Society, "Russia's Great Firewall: Kremlin Control of the Web" (December 2025), [henryjacksonsociety.org](http://henryjacksonsociety.org)
18. Carnegie Endowment for International Peace, "The Architecture of Digital Repression" (March 2026), [carnegieendowment.org](http://carnegieendowment.org)
19. TechCrunch, "Reliance unveils \$110B AI investment plan as India ramps up tech ambitions" (February 2026), [techcrunch.com](http://techcrunch.com)
20. New York Times, "Amazon and Google Eat Into Nvidia's A.I. Chip Supremacy" (January 2026), [nytimes.com](http://nytimes.com)
