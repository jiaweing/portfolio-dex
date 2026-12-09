---
title: "Everyone is distilling everyone"
date: "2026-04-16"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Anthropic","DeepSeek","Google","OpenAI","Claude","Models","Safety","Regulation","Economics","China","US","Geopolitics","Chips","Security","Coding"]
---

In February 2026, Anthropic published a detailed forensic report accusing three Chinese AI labs, DeepSeek, Moonshot AI and MiniMax, of running industrial-scale distillation campaigns against Claude. Over 16 million exchanges. About 24,000 fraudulent accounts. Coordinated proxy networks built to dodge detection. The report was thorough, the evidence was specific, and the message was plain: our competitors are stealing from us.
What nobody wants to say out loud is that distillation is how the whole AI industry works. And Anthropic publishing this report is as much a competitive move as a transparency exercise.
## What happened
According to Anthropic, all three labs ran a similar playbook. They created thousands of fraudulent accounts, routed traffic through commercial proxy services to get around regional access limits, and fired off huge volumes of carefully built prompts aimed at Claude's most valuable skills: agentic reasoning, tool use and coding.
The scale differed by lab. DeepSeek generated over 150,000 exchanges, focused on reasoning, and used Claude to produce censorship-safe alternatives to politically sensitive queries. Moonshot AI ran over 3.4 million exchanges on agentic reasoning, coding and computer vision. MiniMax dwarfed both with over 13 million exchanges on agentic coding and tool orchestration.

```mermaid
xychart-beta
  title "Exchanges with Claude, by lab (millions)"
  x-axis ["DeepSeek", "Moonshot AI", "MiniMax"]
  y-axis "Millions of exchanges" 0 --> 14
  bar [0.15, 3.4, 13]
```

MiniMax's campaign was the most revealing. Anthropic caught it while it was still running, before MiniMax had released the model it was training. When Anthropic shipped a new Claude model mid-campaign, MiniMax pivoted within 24 hours and pointed nearly half its traffic at the new system. That's a live, adaptive extraction operation, not casual data collection.
The proxy setup was just as sophisticated. Anthropic describes "hydra cluster" architectures: sprawling networks of fraudulent accounts spread across API endpoints and third-party cloud platforms. One network ran over 20,000 accounts at once and mixed distillation traffic with legitimate customer requests to make detection harder. Ban one account and another took its place.
## 16 million exchanges is not an accident
The volume says a lot about the economics of AI. Training a frontier model from scratch costs hundreds of millions of dollars, sometimes billions. Distilling one costs a fraction of that. No massive dataset to collect and clean. No tens of thousands of GPUs running for months. Just access to someone else's API and enough clever prompts.
That's why distillation is so attractive and so hard to police. The inputs look like normal usage. The outputs are just text. Nobody breaks in, exploits a vulnerability, or finds a misconfigured database. The attacker uses the product exactly as designed, just not as intended.
Treblle's analysis put it well: "It's industrial espionage via API call." Traditional security tools look for break-ins. Distillation attacks look like revenue.
## The open secret
This is where the story gets uncomfortable. Chinese labs aren't the only ones who distill. It's a big part of how the open-source AI world caught up so fast.
Stanford's Alpaca, one of the first viral open-source instruction-following models, was trained on 52,000 demonstrations generated with OpenAI's text-davinci-003. The researchers were open about it. They fine-tuned Meta's LLaMA 7B on outputs pulled straight from OpenAI's API. It cost under \$600 to make and went viral in the AI community. OpenAI objected, and the project was eventually shut down voluntarily.
Alpaca became a template. Dozens of open-source models followed: take a base model, fine-tune it on outputs from a stronger commercial model, release it, claim competitive performance. Vicuna, WizardLM and many others used versions of this. Much of the 2023 instruction-tuning boom was built on distilled data from commercial APIs.
OpenAI noticed. In early 2025, after DeepSeek released R1, a reasoning model that matched o1 at a fraction of the reported training cost, OpenAI told U.S. lawmakers DeepSeek was "free-riding" on American AI. Microsoft's security team reportedly spotted large-scale data extraction tied to DeepSeek-linked accounts. Google reported a campaign of over 100,000 prompts aimed at extracting Gemini's proprietary reasoning.
By early 2026, all three major U.S. frontier labs (OpenAI, Anthropic and Google) had publicly accused Chinese labs of distillation. They started sharing intelligence through the Frontier Model Forum, an industry nonprofit they co-founded in 2023. The message was coordinated: this is systematic theft and it has to stop.
The line between legitimate use and illicit extraction has always been blurry, though. As analysts told CNBC, "nuance is needed to distinguish between the different narratives." Every major lab distills its own models internally. The technique is standard practice. Whether it counts as "illicit" depends on who's doing it and to whom.
## Anthropic's strategic timing
Anthropic published the report on February 23, 2026, in the middle of a heated fight over U.S. AI chip export controls.
CEO Dario Amodei had been pushing publicly for tighter limits on chip sales to China. He called the Trump administration's decision to allow some Nvidia chip exports "crazy" and compared it to "selling nuclear weapons to North Korea." The company spent over \$1 million lobbying on export controls in Q3 2025 alone.
The report made an argument that lined up neatly with that lobbying: "Without visibility into these attacks, the apparently rapid advancements made by these labs are incorrectly taken as evidence that export controls are ineffective. In reality, these advancements depend in significant part on capabilities extracted from American models, and executing this extraction at scale requires access to advanced chips."
Translated: Chinese labs aren't innovating past export controls, they're cheating, they need our chips to cheat, so tighten the controls.
It's a clever frame. Every Chinese AI breakthrough becomes evidence of theft instead of real capability. Anthropic gets to play patriotic defender of American technology. And the export restrictions it justifies happen to help Anthropic's competitive position.
None of that means the evidence is made up. The technical details are specific and credible: IP address correlations, request metadata, infrastructure indicators, corroboration from other labs. But when they published, how they framed it and the context they chose were all strategy.
## The legal and ethical gray zone
The law around AI distillation is unsettled. Every major lab bans using its outputs to train competing models. OpenAI's terms say: "You may not use output from the Services to develop models that compete with OpenAI." Anthropic has similar rules.
Enforcing those terms across borders is another story. Whether copyright even applies to AI outputs is contested. The U.S. Copyright Office has said purely AI-generated content can't be copyrighted, which makes it awkward to claim someone "stole" your model's outputs. If the outputs can't be copyrighted, what exactly was taken?
Trade secret law is a stronger route, but proving a model was trained on specific outputs is hard. You can't look at a model's weights and say for sure what data produced them. The evidence is always circumstantial: behavioral similarities, timing, metadata trails.
A Berkeley Law analysis framed it as the old tension between innovation and IP protection: "By allowing distillation as a legal practice, smaller AI companies could train efficient models using knowledge extracted from larger, more advanced AI systems without having to replicate the expensive training process from scratch." The hard part is deciding where legitimate learning ends and illicit copying starts.
We've had this fight before. The music industry fought over sampling for decades. Academia has always argued about the line between citation and plagiarism. Open-source licenses exist because the limits of code reuse needed spelling out. AI distillation is the newest round of an old argument about who owns knowledge.
## The safety argument and its limits
The report also makes a national security case. Distilled models lack the originals' safety training, so dangerous capabilities can spread without guardrails, and foreign labs could feed unprotected capabilities into military, intelligence and surveillance systems.
That's a real concern, but it deserves a closer look. It assumes safety training is a proprietary asset that gets "stripped out" in distillation. Safety alignment isn't a secret sauce baked into the weights. It's a set of behavioral constraints added through fine-tuning, RLHF and system prompts. Any lab capable of a 13-million-exchange distillation campaign can apply its own safety training, or deliberately remove it.
Safety and capability also don't separate as cleanly as the report suggests. A model that reasons well about biology can reason about bioweapons. A model that codes well can write malware. The capabilities are dual-use whether they were built independently or distilled from a competitor.
Calling distillation mainly a safety risk instead of a business risk fits Anthropic's image as the "safety-first" lab. But its main worry is almost certainly money: competitors copying its capabilities at a fraction of the cost undercuts its business model.
## What "moat" means now
If your model's outputs are someone else's training data, what does a moat even look like?
In tech, moats usually come from scale, network effects and distribution. In AI, everyone assumed the moat was capability: best model wins. Distillation wears that down. If a competitor can get to 90% of your model's performance for a few hundred thousand dollars of API calls instead of billions in training, the capability gap counts for less.
You can already see it in the market. MiniMax's M2.5 matches Claude Opus on coding benchmarks at roughly 95% lower cost. DeepSeek sells reasoning models for pennies per million tokens. Whether that came from distillation, independent work or both, the gap is closing and the price difference is huge.
The companies that see this are changing their moat strategy. OpenAI is pushing ecosystem lock-in through ChatGPT and enterprise integrations. Google is using distribution across its product suite. Anthropic is betting on trust, safety credentials and enterprise relationships.
Still, when model outputs work as training data, the capability moat is temporary by design. Every API call is a possible lesson for a competitor.
## For builders: act accordingly
If you build on AI APIs, assume your prompts and outputs are, or could become, training data. Your provider probably won't train on them (most have opt-out policies), but the wider industry treats model outputs as something to harvest.
That affects how you think about proprietary workflows. If your edge depends on a specific prompt chain that produces unusually good results, that edge lasts only as long as those outputs stay exclusive. As distillation spreads and gets better, any single model's outputs are worth less, because the knowledge in them diffuses everywhere.
For application builders, real defensibility sits above the model: data, workflow design, user experience, domain-specific integrations. The model itself is turning into a commodity input.
## Does this accelerate or slow down AI?
Both.
Distillation spreads capabilities faster. It's why open-source models went from laughably behind to competitive within 18 months. It's why a well-funded Chinese lab can get close to a frontier American model without matching its R&D budget. It lowers the barrier for every organization that wants to deploy AI, which, through something like Jevons paradox, raises total demand for AI compute and capability.
It may also slow the frontier. If the companies spending billions on research watch their advances get absorbed by competitors for almost nothing, they have less reason to fund that research. Why push the boundary if someone else harvests the results before you can make money from them?
The industry needs both: frontier labs pushing capability forward, and lots of builders adapting it for real use. Distillation makes the second easier while possibly undermining the economics of the first.
Anthropic, OpenAI and Google are trying to make distillation harder with better detection, shared intelligence, legal pressure and technical countermeasures. But as long as model outputs are available through an API, the core weakness stays. You can't sell access to intelligence without also selling the intelligence.
## The bigger picture
The distillation fight is really about who gets to profit from AI and who sets the rules of competition. Anthropic calls it national security. Critics call it monopolistic gatekeeping. The truth is probably in between.
The current setup can't last. Frontier labs spending billions on capabilities that can be extracted for thousands through API calls is not sustainable. Something has to change: the business model, technical defenses good enough to deter extraction, or a legal framework with real enforcement.
Until then, everyone is distilling everyone. The only question is who admits it.
## References
1. Detecting and preventing distillation attacks, Anthropic, February 23, 2026. [https://www.anthropic.com/news/detecting-and-preventing-distillation-attacks](https://www.anthropic.com/news/detecting-and-preventing-distillation-attacks)
2. Anthropic accuses DeepSeek, Moonshot and MiniMax of distillation attacks on Claude, CNBC, February 24, 2026. [https://www.cnbc.com/2026/02/24/anthropic-openai-china-firms-distillation-deepseek.html](https://www.cnbc.com/2026/02/24/anthropic-openai-china-firms-distillation-deepseek.html)
3. OpenAI says China's DeepSeek trained its AI by distilling US models, memo shows, Reuters, February 12, 2026. [https://www.reuters.com/world/china/openai-accuses-deepseek-distilling-us-models-gain-advantage-bloomberg-news-2026-02-12/](https://www.reuters.com/world/china/openai-accuses-deepseek-distilling-us-models-gain-advantage-bloomberg-news-2026-02-12/)
4. The Attack That Looked Like Nothing at All: Anthropic's Distillation Breach Breakdown, Treblle, 2026. [https://treblle.com/blog/anthropic-distillation-breach-breakdown](https://treblle.com/blog/anthropic-distillation-breach-breakdown)
5. Anthropic accuses Chinese AI labs of mining Claude as US debates AI chip exports, TechCrunch, February 23, 2026. [https://techcrunch.com/2026/02/23/anthropic-accuses-chinese-ai-labs-of-mining-claude-as-us-debates-ai-chip-exports/](https://techcrunch.com/2026/02/23/anthropic-accuses-chinese-ai-labs-of-mining-claude-as-us-debates-ai-chip-exports/)
6. Google fears massive attempt to clone Gemini AI through model extraction, CSO Online. [https://www.csoonline.com/article/4132098/google-fears-massive-attempt-to-clone-gemini-ai-through-model-extraction.html](https://www.csoonline.com/article/4132098/google-fears-massive-attempt-to-clone-gemini-ai-through-model-extraction.html)
7. OpenAI, Anthropic and Google unite to combat model copying in China, Australian Financial Review, April 7, 2026. [https://www.afr.com/world/north-america/openai-anthropic-google-unite-to-combat-model-copying-in-china-20260407-p5zlr5](https://www.afr.com/world/north-america/openai-anthropic-google-unite-to-combat-model-copying-in-china-20260407-p5zlr5)
8. Alpaca: A Strong, Replicable Instruction-Following Model, Stanford CRFM, March 13, 2023. [https://crfm.stanford.edu/2023/03/13/alpaca.html](https://crfm.stanford.edu/2023/03/13/alpaca.html)
9. AI Model Distillation Attacks: What They Are and Why They Matter, MindStudio, March 7, 2026. [https://www.mindstudio.ai/blog/ai-model-distillation-attacks-explained/](https://www.mindstudio.ai/blog/ai-model-distillation-attacks-explained/)
10. The Innovation Dilemma: AI Distillation in OpenAI v. DeepSeek, Berkeley Law, March 30, 2025. [https://sites.law.berkeley.edu/thenetwork/2025/03/30/the-innovation-dilemma-ai-distillation-in-openai-v-deepseek/](https://sites.law.berkeley.edu/thenetwork/2025/03/30/the-innovation-dilemma-ai-distillation-in-openai-v-deepseek/)
11. Is AI Distillation By DeepSeek IP Theft?, Winston & Strawn. [https://www.winston.com/en/insights-news/is-ai-distillation-by-deepseek-ip-theft](https://www.winston.com/en/insights-news/is-ai-distillation-by-deepseek-ip-theft)
12. DeepSeek, Model Distillation, and the Future of AI IP Protection, Fenwick. [https://www.fenwick.com/insights/publications/deepseek-model-distillation-and-the-future-of-ai-ip-protection](https://www.fenwick.com/insights/publications/deepseek-model-distillation-and-the-future-of-ai-ip-protection)
13. The fight over China splitting Big Tech, Politico, February 11, 2026. [https://www.politico.com/newsletters/digital-future-daily/2026/02/11/why-anthropic-is-clashing-with-nvidia-on-exports-00776449](https://www.politico.com/newsletters/digital-future-daily/2026/02/11/why-anthropic-is-clashing-with-nvidia-on-exports-00776449)
14. What is Knowledge Distillation?, IBM. [https://www.ibm.com/think/topics/knowledge-distillation](https://www.ibm.com/think/topics/knowledge-distillation)
