---
title: "Cohere just bet $20 billion on sovereignty"
date: "2026-04-28"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Business"]
tagColors: {"Business":"red"}
postTags: ["Geopolitics","Regulation","Cloud","Models","Security","Privacy","Data Centers","GPU","Chips","Microsoft","Google","OpenAI","xAI","Meta","US","China","Singapore","Economics"]
---

On April 24, Cohere announced it would merge with Germany's Aleph Alpha in a deal valuing the combined company at \$20 billion. Schwarz Group, the parent of Lidl and one of Aleph Alpha's top backers, is putting in \$600 million to lead Cohere's Series E. The Canadian and German governments both helped broker it. Cohere's shareholders will own roughly 90% of the new company and Aleph Alpha's the other 10%.
```mermaid
flowchart LR
    S["Schwarz Group"] -->|"$600M, leads Series E"| C["Cohere"]
    G["Canada + Germany governments"] -.->|"helped broker"| M
    C -->|"~90% of shares"| M["Combined company, $20B"]
    A["Aleph Alpha"] -->|"~10% of shares"| M
```
Cohere is betting that sovereignty (deploying, governing, and controlling AI without relying on American hyperscalers) is about to become the main thing European enterprises and governments buy on. If they're right, this could be the first credible enterprise AI platform that's neither American nor Chinese. If they're wrong, they overpaid for a pivot.
## The setup
Europe is caught in a squeeze. The US State Department is warning allies about Chinese AI espionage and pushing for tighter technology controls. Meanwhile American companies are hoovering up European enterprise data through cloud services governed by US law. The CLOUD Act lets US law enforcement compel American companies to hand over data stored abroad, even if the servers sit in Frankfurt or Amsterdam. Picking "EU region" in AWS or Azure doesn't give you sovereignty if the provider is US-headquartered. Jurisdiction follows the company, not the data center.
GDPR already made data residency a real constraint. Meta paid €1.2 billion for transferring EU user data to the United States. TikTok paid €530 million. Uber paid €290 million. Those are line items on balance sheets, not theoretical risks. According to Deloitte, 73% of enterprises cite data privacy and security as their top AI risk, and 77% factor a vendor's country of origin into AI purchases.
Cohere is betting "AI sovereignty" becomes the enterprise version of GDPR compliance: table stakes, not optional. The pitch is simple. You shouldn't have to send your most sensitive data to an American cloud to use AI.
## What Cohere actually gets
Aleph Alpha isn't a frontier model lab. It pivoted away from building large language models toward enterprise AI applications. What it does have is something Cohere can't easily build: deep relationships with the German public sector and regulated European industries. Those government pipelines are the real asset.
Cohere brings global AI scale. Founded in 2019 by former Google researchers including Aidan Gomez (a co-author of the original Transformer paper), it's known for enterprise AI built around deployability and data privacy. It had already raised \$1.6 billion from investors including Nvidia and AMD before this deal. The merger gives Cohere an anchor in Europe's largest economy and a direct line into the institutions most likely to mandate sovereign AI.
The press release calls the combined company "a transatlantic AI powerhouse, anchored in Germany and Canada." That framing is deliberate: a Canadian-German alliance built as a counterweight to Silicon Valley, with no American company opening a European office.
## Why cloud sovereignty failed but AI sovereignty might not
Europe has tried this before. The cloud sovereignty wave of the 2010s produced OVHcloud, Scaleway, and Hetzner, European-owned alternatives to AWS and Azure. It went badly. European cloud providers hold just 15% of their own market, down from 29% in 2017. Synergy Research called the hyperscalers' dominance "an impossible hill to climb." The EU Commission is now considering dropping Microsoft Azure for OVHcloud for its own infrastructure, but that's more political statement than market shift.
The European clouds lost because infrastructure is a scale game. AWS, Azure, and Google Cloud can outspend any European competitor on data centers, networking, and developer tooling. The gap in services is real. Scaleway is 60% cheaper on some workloads but offers fewer advanced features. For most enterprises, hyperscaler convenience beat the sovereignty argument.
AI might be different because it's stickier. Cloud infrastructure is fairly interchangeable. Moving a Kubernetes cluster from AWS to Scaleway takes effort but not a rethink of your whole stack. AI models aren't like that. Once an enterprise fine-tunes a model on proprietary data, builds workflows around how it behaves, and wires it into decision-making, switching costs get enormous. The model layer creates lock-in the infrastructure layer never could.
That asymmetry is Cohere's bet. Get European enterprises building on Cohere's models, deployed on sovereign infrastructure, and switching costs keep them for years. Sovereignty sticks at the model layer, not the cloud layer.
## The American version of the same play
Cohere isn't the only one treating vertical integration as sovereignty. Elon Musk's Terafab project, announced in March 2026, is the American mirror image.
Terafab is a planned semiconductor complex in Austin, Texas, developed jointly by Tesla, SpaceX, and xAI. It aims to put chip design, fabrication, memory production, advanced packaging, and testing under one roof and produce more than one terawatt of AI compute capacity per year. Tesla plans to use Intel's 14A process, which would make it Intel's first major customer for that technology.
Same logic as Cohere, different layer of the stack. Musk doesn't want his AI plans depending on TSMC's fab capacity in Taiwan or Nvidia's GPU allocation. He wants to own the whole pipeline. The risk he's hedging is supply chain fragility rather than regulation.
Both moves rest on one idea: once AI is critical infrastructure, depending on someone else's stack is an unacceptable strategic risk. Cohere is selling that idea to European governments. Musk is building it for himself.
## The middle powers are moving
Cohere's merger fits a bigger pattern: the AI middle powers, countries that aren't the US or China and won't just rent their AI from either.
Japan's Sakana AI, founded by former Google researchers, is building domestic AI infrastructure. South Korea is backing a massive state-led AI push. Israel's AI21 Labs is reportedly exploring strategic options. The UAE's G42 is investing heavily in AI compute. In Europe, Germany has DeepL and Black Forest Labs. France has Mistral. The Netherlands has Axelera AI.
They all see AI capability becoming a prerequisite for economic competitiveness, and outsourcing it entirely to the US or China as a dependency that's hard to undo. Carnegie's Anton Leicht put it directly: the AI middle powers "need to find a strategy for participating in rapid AI progress," and that depends on finding a niche, securing compute, and building defensive capabilities.
Cohere's niche is clear: be the sovereign enterprise AI provider for organizations that can't or won't depend on American tech. Whether that niche can justify a \$20 billion valuation is another matter.
## The incumbent problem
The thesis gets harder to defend here. Google, Microsoft, and Amazon are absorbing sovereignty demand instead of ignoring it.
AWS launched its European Sovereign Cloud in January 2026: an isolated cloud entirely within the EU, governed by a European board and staffed by European employees. Microsoft offers Azure sovereign configurations with locally managed encryption keys. OpenAI now offers European data residency for ChatGPT Enterprise and its API platform. Google expanded its AI investments in Singapore and runs sovereign cloud deployments for governments across Asia.
Critics are right that these "quasi-sovereign" options aren't true sovereignty. The CLOUD Act still applies because the parent company is American. But for many enterprises the mitigation is good enough. They get EU data residency, local key management, and contractual protections on a platform with a far bigger feature set than Cohere or Aleph Alpha can offer today.
The Council on Foreign Relations noted that hyperscaler sovereign clouds "may be the closest our allies come to true digital sovereignty." That's both a concession and a competitive threat. If 80% sovereignty on AWS is good enough for 80% of enterprises, Cohere's market shrinks to the remaining 20%: the most regulated, most sensitive, most government-adjacent workloads.
Still a big market, but a different business from a general-purpose AI platform.
## Regional models as a wedge
Regional AI models could widen Cohere's market. A model fine-tuned on French legal documents, German industrial data, or Singaporean regulations should beat a generic global model on those tasks. If Cohere builds a portfolio of regionally specialized models, each on sovereign infrastructure, that's value the hyperscalers can't easily copy.
The demand is already there. The Linux Foundation found 82% of organizations are already building customized AI solutions to keep control. People want models that understand local languages, culture, and regulation. Aleph Alpha's ties to German institutions give Cohere a head start on exactly this.
The risk is that open-weight models make the advantage temporary. Meta's Llama, Alibaba's Qwen, and Mistral's models are all free to fine-tune. Any enterprise can download one, fine-tune it on local data, and run it wherever they like. Cohere needs more than "a model you can run in Europe." It needs a full-stack sovereign AI offering that's easier, faster, and more reliable than doing it yourself.
## What the bet assumes
Cohere's \$20 billion bet assumes a specific future: AI fragments further along geopolitical lines, data sovereignty rules tighten, and enterprises increasingly want AI that runs entirely outside American legal jurisdiction.
If that future arrives, Cohere is well placed. It is a transatlantic company anchored in two G7 nations, with government backing on both sides, deep enterprise relationships in Europe's largest economy, and a product built for sovereign deployment from day one. Nobody else has that combination.
It might not arrive. If hyperscaler sovereign clouds are "good enough" for most enterprises, if open-weight models commoditize the AI layer, or if geopolitics swings back toward cooperation, Cohere may have overpaid for a thesis that only half comes true.
My read: sovereignty is becoming a real buying criterion for a slice of the market, not all of it. Cohere doesn't need to win everywhere, only where sovereignty is non-negotiable: defense, healthcare, public sector, critical infrastructure, and heavily regulated industries. That's narrower than "enterprise AI," but deep, and growing.
The merger is about who controls the infrastructure layer of the next economy more than it's about models. Politics will answer that \$20 billion question more than technology will.
## References
1. "Cohere valued at \$20B amid Aleph Alpha deal," Axios, April 24, 2026. [Link](https://www.axios.com/2026/04/24/cohere-20-billion-aleph-alpha-europe)
2. "Cohere acquires, merges with Germany-based startup to create a 'transatlantic AI powerhouse'," TechCrunch, April 24, 2026. [Link](https://techcrunch.com/2026/04/24/cohere-acquires-merges-with-german-based-startup-to-create-a-transatlantic-ai-powerhouse/)
3. "Cohere to acquire German AI company Aleph Alpha as it looks to expand in Europe," CNBC, April 24, 2026. [Link](https://www.cnbc.com/2026/04/24/cohere-aleph-alpha-germany-ai-europe-expansion.html)
4. "Sovereign AI for the World: Cohere and Aleph Alpha to Form Global AI Powerhouse," BusinessWire, April 24, 2026. [Link](https://www.businesswire.com/news/home/20260424174908/en/Sovereign-AI-for-the-World-Cohere-and-Aleph-Alpha-to-Form-Global-AI-Powerhouse-as-Nations-and-Enterprises-Demand-Control-Over-Their-Technology)
5. "Why Cohere is merging with Aleph Alpha," TechCrunch, April 25, 2026. [Link](https://techcrunch.com/2026/04/25/why-cohere-is-merging-with-aleph-alpha/)
6. "Cohere's European push highlights the rise of AI's middle powers beyond the US and China," Fortune, April 24, 2026. [Link](https://finance.yahoo.com/sectors/technology/articles/cohere-european-push-highlights-rise-174626376.html)
7. "A.I. Start-Ups From Canada and Germany Merge to Take On Silicon Valley," The New York Times, April 24, 2026. [Link](https://www.nytimes.com/2026/04/24/business/cohere-aleph-alpha-ai-merger.html)
8. "Cohere acquires Aleph Alpha in \$20bn sovereign AI push," PitchBook, April 24, 2026. [Link](https://pitchbook.com/news/articles/cohere-acquires-aleph-alpha-in-20bn-sovereign-ai-push)
9. "AI Data Residency Requirements by Region: The Complete Enterprise Compliance Guide," Prem AI, February 2026. [Link](https://blog.premai.io/ai-data-residency-requirements-by-region-the-complete-enterprise-compliance-guide/)
10. "US clouds crush European competition on their home turf," The Register, July 2025. [Link](https://www.theregister.com/2025/07/28/euro_cloud_vs_us/)
11. "Two Sovereign Clouds, One Legal Wall," Julien Simon, February 2026. [Link](https://julsimon.medium.com/two-sovereign-clouds-one-legal-wall-ff39bcc0432b)
12. "Elon Musk lays out Terafab AI chip project plan," Reuters, April 23, 2026. [Link](https://www.reuters.com/business/autos-transportation/elon-musk-lays-out-terafab-ai-chip-project-plan-2026-04-23/)
13. "Musk says SpaceX and Tesla to build advanced chip factories in Austin," CNBC, March 23, 2026. [Link](https://www.cnbc.com/2026/03/23/musk-says-spacex-and-tesla-to-build-advanced-chip-factories-in-austin.html)
14. "The AI Sovereignty Paradox at Home and Abroad," Council on Foreign Relations, 2026. [Link](https://cfr.org)
15. "The Essential Role of Open Source in Sovereign AI," Linux Foundation, October 2025. [Link](https://linuxfoundation.org)
16. "Introducing data residency in Europe," OpenAI, 2026. [Link](https://openai.com/index/introducing-data-residency-in-europe/)
17. "France Moves Health Data Hub to Domestic Cloud Provider in Shift Toward Digital Sovereignty," PYMNTS, 2026. [Link](https://www.pymnts.com/cpi-posts/france-moves-health-data-hub-to-domestic-cloud-provider-in-shift-toward-digital-sovereignty/)
18. "A Roadmap for AI Middle Powers," Anton Leicht, Carnegie Endowment for International Peace, January 2026. [Link](https://writing.antonleicht.me/p/a-roadmap-for-ai-middle-powers)
