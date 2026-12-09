---
title: "Armies are getting AI brains"
date: "2026-04-07"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

In March 2026, Fujitsu announced that Japan's Acquisition, Technology & Logistics Agency (ATLA) had contracted it to build what it calls "AI staff officers": agentic AI systems that help Self-Defense Forces commanders with fast decisions, intelligence analysis and operational planning. The project runs on a multi-agent architecture, where several AI models work together to collect data on their own, analyze it, and produce recommendations commanders can act on.
It's a government defense contract with a clear brief: put AI agents into the command chain. Japan isn't alone. From Singapore to the United States, militaries are racing to build AI into command and control. What I'm not sure of is whether anyone is thinking hard enough about what it means.
## From spreadsheets to staff officers
For years, military AI meant analytics. Pattern recognition on satellite imagery. Logistics optimization. Predictive maintenance. Useful, but passive: tools that helped humans process information faster.
What Fujitsu is building for ATLA is different. These tools don't wait to be asked. They're agents that perceive their environment, reason toward objectives, and carry out steps on their own. ATLA's project description lists three goals: faster decision-making, superiority in information gathering and analysis, and less burden on SDF personnel.
"Reducing burden" and "labor-saving" are the same phrases we use for AI agents in software engineering or customer support. When an AI agent drafts a blog post or triages support tickets, a mistake costs time and annoyance. When the job is military operational planning, a mistake costs lives.
## The agent model hits the battlefield
If you work in tech, Fujitsu's architecture will look familiar. Multi-agent systems. Autonomous data collection. Reasoning toward objectives. It's the same agentic AI approach that's changing software development: give the AI a goal and let it work out the steps.
"One agent, one job" works for narrow tasks. Military command isn't narrow. A staff officer pulls together incomplete intelligence, weighs political constraints, anticipates the enemy's response, and makes judgment calls under uncertainty. Can an agent that's great at retrieval and pattern matching actually take part in that kind of reasoning? Or will it just be very fast at producing confidently wrong recommendations?
Georgetown's Center for Security and Emerging Technology published a framework on exactly this in April 2025. Its report on AI for military decision-making says AI systems can improve situational awareness and speed up operational decisions, but only with "clear operational scopes, robust training, and vigilant risk mitigation." The danger sits in the gap between what AI does in a controlled setting and what it does in the fog of war.
## The trust problem is a black box problem
Military decisions run on trust. A commander trusts their staff because they know how those officers think, what they assume, and where their judgment is weak. That trust comes from shared doctrine, training and experience.
AI systems, especially the large language models and deep learning architectures behind modern agents, don't give you that kind of visibility. The best-performing models are black boxes. They can tell you what they recommend, but they can't reliably tell you why. That's the explainability problem, and in a military setting it's far from academic.
Researchers at West Point's Lieber Institute argue that because black-box AI can't explain itself, commanders may not understand how it weighed critical factors like proportionality in targeting decisions. Germany's reading of international humanitarian law goes further, saying "no abstract calculations are possible" when assessing military advantage. That position flatly contradicts how AI systems work.
War on the Rocks said it bluntly in an August 2025 piece: "AI is not a turnkey solution to military dominance. It is a complex, rapidly evolving capability that demands strategic patience, institutional expertise, rigorous oversight, and a deep understanding of its inner workings."
And yet the incentives push the other way. The pitch for military AI is always speed.
## The speed trap
The main argument for AI in command and control is that modern warfare squeezes decision cycles until humans can't keep up. Drone swarms, cyber attacks and electronic warfare move on timescales where waiting for a human to take in information, think and decide is a tactical disadvantage.
That's a real problem. But speed without judgment just gets you to your mistakes faster.
Israel's use of AI targeting in Gaza shows both sides. The Lavender system, an AI-powered database, identified roughly 37,000 potential targets linked to Hamas. According to +972 Magazine, human analysts often spent only about 20 seconds reviewing each AI-generated target, mostly to confirm the target was male. The system was known to have an error rate of about 10 percent and sometimes flagged people with only loose links to militant groups.
It sped up the targeting cycle and contributed to destruction on a huge scale. The UN verified that nearly 70 percent of casualties were women and children. Whether it served the stated military goals, or undercut them by causing massive civilian harm that complicated the wider strategic picture, is still hotly contested.
Build systems optimized for speed and the institution will want to use that speed. Slowing down to verify, question and apply human judgment starts to feel like a bottleneck instead of a safeguard.
## Who gets the AI staff officer?
Fujitsu's ATLA contract raises a question beyond Japan: who gets access to military-grade AI?
Export controls haven't caught up. The International Traffic in Arms Regulations (ITAR) and Export Administration Regulations (EAR) were built for discrete transfers of fixed information between known parties. They're a poor fit for AI systems that generate new outputs on demand. Frontier models can probably produce technical information these rules would control, but enforcement hasn't been updated to match.
Geopolitically, it's competitive AI proliferation. The U.S. has been tightening AI chip export controls while promoting American AI through programs like the AI Diffusion Rule. Allies get preferred access. Adversaries get restrictions. But the line between ally and adversary isn't always clean, and the technology keeps getting more commoditized.
For countries building their own military AI, export controls create both limits and incentives. Japan investing in domestic defense AI through Fujitsu, instead of relying only on U.S. systems, is partly about sovereignty. Lockheed Martin and Fujitsu formalized an industrial collaboration for Japan's defense sector in February 2026, but the AI staff officer project is distinctly Japanese, built on Japanese infrastructure with Japanese startups through an open innovation program.
## Small nations, big stakes
Singapore is a good lens for what military AI means for smaller countries. It has a conscript army, a defense budget that grew from S\$11.4 billion in 2021 to an estimated S\$17.7 billion in 2025, and a location that demands a technological edge. It has been investing hard in defense AI.
The Defence Science and Technology Agency (DSTA) launched Gaia, a generative AI assistant for defense operations. Singapore's air force expanded a partnership with Shield AI on autonomous drones. DSTA and Thales set up a joint lab for AI-enabled combat systems. And at the 2025 Singapore Defence Technology Summit, the Ministry of Defence announced work on generative AI to "support decision making of commanders," wording very close to what Fujitsu is building for Japan.
For a small country with a conscript army, the appeal is obvious. AI can multiply what a limited force can do. The same questions still apply. How do you build trust in systems your conscripts never trained with growing up? How do you keep meaningful human control when the technology is built to move faster than human deliberation?
## The institutional problem
Japan, Singapore, the United States and NATO allies are all heading the same way, and the pace is picking up. The hard problems are institutional. How do you train commanders to work with AI advisors they can't fully understand? How do you write doctrine for systems that behave differently from one deployment to the next? Who is accountable when the machine's recommendation was followed and the result was catastrophic?
The National Defense University's Institute for National Strategic Studies named the core problem well. When an AI system shows emergent behaviour, doing something nobody programmed or expected, it can go beyond its command intent. They called it "insubordination by algorithm." We're handing AI authority inside hierarchies that depend on predictability and accountability, two things AI isn't good at yet.
Fujitsu's AI staff officers may turn out useful. Singapore's bets may pay off. But the countries that get this right won't be the ones that deploy fastest. They'll be the ones that build the doctrine, training and oversight to use these tools without being used by them.
I'm not sure anyone is writing the rules of engagement.
## References
1. [Fujitsu hired to develop AI support for SDF commanders](https://www.asahi.com/ajw/articles/16424126), The Asahi Shimbun
2. [Fujitsu launches Japan's first defense tech open innovation program](https://global.fujitsu/en-global/pr/news/2026/03/10-01), Fujitsu Global
3. [Japan Boosts Domestic AI Defense Tech With Fujitsu Accelerator Program](https://thedefensepost.com/2026/03/10/japan-ai-defense-fujitsu/), The Defense Post
4. [AI for Military Decision-Making: Harnessing the Advantages and Avoiding the Risks](https://cset.georgetown.edu/publication/ai-for-military-decision-making/), Georgetown CSET, April 2025
5. [Targeting in the Black Box: The Need to Reprioritize AI Explainability](https://lieber.westpoint.edu/targeting-black-box-need-reprioritize-ai-explainability/), Lieber Institute, West Point
6. [Building Trust in Military AI Starts with Opening the Black Box](https://warontherocks.com/2025/08/building-trust-in-military-ai-starts-with-opening-the-black-box/), War on the Rocks, August 2025
7. ['Lavender': The AI machine directing Israel's bombing spree in Gaza](https://www.972mag.com/lavender-ai-israeli-army-gaza/), +972 Magazine
8. [The Agentic Database and Military Command: A Perspective on Autonomous C2 Systems](https://inss.ndu.edu/news/Article/4333776/the-agentic-database-and-military-command-a-perspective-on-autonomous-c2-systems/), Institute for National Strategic Studies
9. [Singapore Pushes Modern Warfare Preparation With AI and Gaming Tech](https://thedefensepost.com/2025/09/23/singapore-ai-gaming-defense/), The Defense Post
10. [Singapore's defence sector sees more coordinated efforts in AI and cybersecurity](https://govinsider.asia/intl-en/article/singapores-defence-sector-sees-more-coordinated-efforts-in-ai-and-cybersecurity), GovInsider
11. [Singapore's DSTA, Thales to develop AI tech for combat systems](https://www.army-technology.com/news/singapores-dsta-thales-ai-tech/), Army Technology
12. [Lockheed Martin and Fujitsu Formalize Industrial Collaboration for Japan Defense](https://news.lockheedmartin.com/2026-02-12-Lockheed-Martin-and-Fujitsu-Formalize-Industrial-Collaboration-for-Japan-Defense), Lockheed Martin
13. [AI Model Outputs Demand the Attention of Export Control Agencies](https://www.justsecurity.org/126643/ai-model-outputs-export-control/), Just Security
14. [Explainable AI in the military domain](https://link.springer.com/article/10.1007/s10676-024-09762-w), Ethics and Information Technology
