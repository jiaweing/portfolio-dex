---
title: "Anthropic built a god and locked the door"
date: "2026-04-19"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Anthropic","Claude","Safety","Models","Security","Open Source","Moats","Economics","Regulation","Apple","Google","Microsoft","Meta","DeepSeek"]
---

In late March 2026, Anthropic accidentally leaked internal documents describing a model they called Claude Mythos, internally codenamed Capybara. It was the first AI model to cross the 10-trillion-parameter threshold, a staggering leap from the estimated 1.8 trillion parameters of GPT-4 just two years earlier. Within days, cybersecurity stocks posted one of their worst single-day sell-offs in recent memory.
What Anthropic did next mattered more than the leak. It did the opposite of what other frontier labs do with a capability breakthrough: it refused to ship it.
On April 7, 2026, Anthropic formally announced Claude Mythos Preview alongside Project Glasswing, a tightly controlled initiative giving roughly 50 organizations access to the model for defensive cybersecurity work. No public API. No general availability. No launch day fanfare. In an industry defined by the race to release, Anthropic held its most powerful model behind closed doors.
## The model that broke the framework
Anthropic's Responsible Scaling Policy (RSP) defines AI Safety Levels, or ASLs, modeled after biosafety levels used for handling dangerous biological materials. Each level corresponds to a threshold of capability that triggers increasingly strict safeguards. ASL-2 covers current commercially deployed models. ASL-3 applies when a model could provide "meaningful uplift" to attackers in dangerous domains. ASL-4, which had never been triggered before, was designed for models representing a qualitative leap in autonomous capability.
Claude Mythos Preview triggered ASL-4.
In the system card, when tested against roughly 7,000 entry points across a thousand open-source repositories from the OSS-Fuzz corpus, previous frontier models like Opus 4.6 managed a single tier-3 crash each. Mythos Preview achieved 595 crashes at tiers 1 and 2, added crashes at tiers 3 and 4, and accomplished full control flow hijack, the most severe category, on ten separate, fully patched targets. According to Anthropic, more than 99 percent of the thousands of vulnerabilities Mythos identified remain unpatched, many having gone unnoticed for decades.
This model isn't marginally better at finding bugs. It can autonomously discover and develop exploits for zero-day vulnerabilities across every major operating system and web browser.
## Project Glasswing and the logic of restraint
Instead of a product launch, Anthropic assembled a coalition. Project Glasswing partners include Amazon Web Services, Apple, Broadcom, Cisco, CrowdStrike, Google, JPMorganChase, the Linux Foundation, Microsoft, NVIDIA, and Palo Alto Networks, along with roughly 40 additional organizations responsible for critical software infrastructure. Their mandate: use Mythos to scan and secure systems, share findings with the wider industry, and study the model's implications before any broader deployment.
If a model can find vulnerabilities faster than any human team, you want defenders to have it first. You patch the holes before the capability proliferates. It's responsible disclosure in security research, scaled up.
Concentrating access among a handful of elite organizations creates an asymmetry. The companies inside Glasswing get to harden their systems. Everyone else has to wait, trusting that the benefits will trickle down through shared learnings and patched code. Whether that trust is warranted depends on how seriously these partners take the "share findings" mandate and how quickly patches actually reach production.
## Safety leadership or positioning?
The cynical reading is that Anthropic can't yet monetize Mythos at scale without catastrophic liability risk, so it has reframed restraint as virtue. By positioning themselves as the responsible lab, they earn regulatory goodwill, attract safety-conscious enterprise customers, and differentiate from competitors who ship first and ask questions later.
There's probably some truth to this. Anthropic is reportedly valued at around \$61.5 billion, and walking away from the revenue a 10-trillion-parameter model could generate is also a business calculation. The company needs to believe that the long-term value of trust exceeds the short-term value of an API launch.
But pure strategy doesn't explain it. Anthropic's RSP was published years before Mythos existed. The ASL framework was designed for a model capable enough to trigger the highest safety classification, and when that arrived, Anthropic followed through. In an industry where safety commitments are routinely marketing copy, honoring a self-imposed constraint is noteworthy, even if the motives are mixed. Whether Anthropic is sincere may matter less when the structural incentives point the same way.
## The Economist and the "five geeks" problem
The Economist's April 16 cover story ran with "America wakes up to AI's dangerous power." The rhetoric about "five geeks with godlike command" captures a real anxiety but oversimplifies.
The framing suggests a small group making unilateral decisions about technology that affects everyone. That's partially accurate, but the decisions happen in an institutional context. Anthropic has external review processes, published risk reports, and a compliance framework. They're imperfect, but not nothing.
The underlying problem is legitimate: there's no democratic process for deciding whether a model like Mythos should exist, who should have access to it, or what safeguards are sufficient. Anthropic's internal governance, however sophisticated, is still a private company making decisions about public risk. Whether it decides well is one question. Whether any private company should be deciding at all is another.
## The open-source shadow
While Anthropic locks Mythos away, the rest of the AI ecosystem is moving in the opposite direction. DeepSeek V4, a 1-trillion-parameter open-weights model, dropped in early 2026 and reportedly matches frontier closed models on several benchmarks. Meta's Llama continues to iterate. Google released Gemma for consumer hardware. The gap between frontier and open-source models, once measured in years, has shrunk to months.
Withholding Mythos only works as a safety measure if the capability stays scarce, but the techniques, architectures, and training approaches behind it aren't secret. They're emerging from research labs and open-source projects worldwide. If another lab, or an open-source effort, reaches similar cybersecurity capabilities without the same safety infrastructure, Anthropic's restraint could look less like leadership and more like unilateral disarmament.
The counterargument is that the specific combination of scale, training data, and fine-tuning that produces Mythos-level cybersecurity capability may be harder to replicate than general language capabilities. A model that matches GPT-4 on coding benchmarks isn't necessarily one that can achieve tier-5 control flow hijacks on patched software. The gap between "good at code" and "can autonomously discover zero-days" might be wider than the benchmark leaderboards suggest.
Still, every month Mythos stays locked away is a month the broader ecosystem moves closer to similar capabilities without the same guardrails.
## The competitive calculus
For Anthropic's business, the decision cuts both ways. Glasswing partners like CrowdStrike and Palo Alto Networks gain a genuine competitive advantage in their core markets, strengthening their relationship with Anthropic and validating the model's capabilities. Exclusive access creates a moat that enterprise customers may find compelling.
Anthropic also released Opus 4.7, a publicly available model that improves on Opus 4.6 in software engineering and vision tasks. The message is that Anthropic will ship the best model it responsibly can and hold back the one it can't, which sets a capability ceiling competitors know exists but can't access.
The risk is that competitors decide not to follow the same playbook. OpenAI, Google, and xAI are all pursuing frontier models aggressively. If one of them reaches comparable capabilities and decides to ship anyway, Anthropic's restraint becomes a competitive disadvantage without a corresponding safety benefit. The precedent only holds if others adopt it.
## The precedent
What makes the Mythos decision significant beyond Anthropic is that it's the first time a frontier AI lab has built a model, acknowledged it's the most powerful thing they've created, and explicitly chosen not to release it on the grounds that the risk outweighs the benefit.
The precedent cuts both ways. If it holds, if other labs adopt similar frameworks and follow through when their models cross safety thresholds, it sets a norm of restraint that could reduce catastrophic AI risk, and it shows the industry's safety rhetoric can become operational decisions.
If the next lab to build something comparable ships it anyway, the Mythos episode becomes a footnote, one company setting a standard the market refused to follow.
We don't know which way it goes. The gap between what labs can build and what they're willing to release is now wider than it has been, and the most consequential decisions in AI are made there, in the rooms where someone decides whether to press the launch button.
## References
1. Anthropic, "Claude Mythos Preview System Card" (April 2026), [anthropic.com](http://anthropic.com)
2. Anthropic, "Project Glasswing: Securing critical software for the AI era" (April 2026), [anthropic.com](http://anthropic.com)
3. Anthropic, "Claude Mythos Preview," [red.anthropic.com](http://red.anthropic.com) (April 2026), [red.anthropic.com](http://red.anthropic.com)
4. Anthropic, "Responsible Scaling Policy Version 3.0" (February 2026), [anthropic.com](http://anthropic.com)
5. Anthropic, "Introducing Claude Opus 4.7" (April 2026), [anthropic.com](http://anthropic.com)
6. The Economist, "America wakes up to AI's dangerous power" (April 2026), [economist.com](http://economist.com)
7. Fortune, "Anthropic is giving some firms early access to Claude Mythos to bolster cybersecurity defenses" (April 2026), [fortune.com](http://fortune.com)
8. Politico, "Anthropic's AI sparks concerns over a new national security risk" (April 2026), [politico.com](http://politico.com)
9. PBS NewsHour, "Anthropic's powerful new AI model raises concerns about high-tech risks" (April 2026), [pbs.org](http://pbs.org)
10. Arctic Wolf, "Project Glasswing Marks a Turning Point for Cybersecurity" (April 2026), [arcticwolf.com](http://arcticwolf.com)
11. Stanford HAI, "The 2026 AI Index Report: Technical Performance," [hai.stanford.edu](http://hai.stanford.edu)
