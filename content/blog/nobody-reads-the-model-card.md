---
title: "Nobody reads the model card"
date: "2026-04-12"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Every major AI model ships with a model card. It's the most honest document about what the model can and can't do: its limitations, biases, intended uses and benchmarks. Almost nobody reads them.
The real alignment problem today is the gap between AI safety documentation and how models get deployed. We spend huge energy debating whether models might become sentient or turn against human values someday, and ignore the misalignment happening now: the humans deploying these models don't read the instructions.
## What model cards are
In 2019, Margaret Mitchell, Timnit Gebru and colleagues at Google proposed "model cards" as a framework for transparent model reporting. The idea was simple. Every trained machine learning model should ship with a short document covering its performance, intended uses, limitations and potential biases. A nutrition label for AI.
The original paper, presented at the ACM Conference on Fairness, Accountability, and Transparency, argued model cards should include benchmarked evaluations across different demographic and cultural groups. The point was to show downstream users where a model would fail, not just what it could do.
It stuck. Every major lab now publishes some version:
- **OpenAI** publishes system cards for GPT models, with safety evaluations, capability assessments and preparedness framework results.
- **Anthropic** releases system cards for Claude models, covering responsible scaling policy evaluations, safety tests and behavioral assessments.
- **Google DeepMind** maintains model cards for Gemini and other models.
- **Meta** provides model cards for Llama, with training methodology, intended uses and out-of-scope applications.
- **Hugging Face** made model cards a standard part of its model hub, with a template any developer can use.
They're public, detailed and often pretty candid about what can go wrong.
## The biggest lie in AI development
Nobody reads them.
You see it in every developer community, every hackathon, every startup sprint. Find a model that seems to work, copy the API call from a tutorial or quickstart, wire it into your app, ship it. The model card never comes up.
A 2025 study collected in the AI Model Risk Catalog found that risk reporting in model cards is "too thin, too biased toward technical/bias issues, and not nearly structured or candid enough about the harms we actually see." Even the information that is there goes unread. It sits in PDFs and web pages developers scroll past on the way to the API reference.
It's like nobody reading Terms of Service, with higher stakes. Skip Apple's ToS and you might miss a data collection clause. Skip a model card and you might miss that the model you're using for medical triage has known failure modes with certain demographic groups, or that your deployed coding assistant hallucinates plausible but wrong security configurations.
Software in general shows the same pattern. A well-known 2017 experiment by York University researchers found virtually nobody reads online contracts and called the reflexive "I agree" click "the biggest lie on the internet." Model cards got the same fate.
## The open source license parallel
Open source has dealt with this exact problem for decades.
Every open source project has a license. It sets what you can and can't do with the code: commercial use, whether modifications must be shared, attribution. These licenses are legally binding. Courts have enforced them.
Still, as the Linux Foundation has documented, compliance stays a persistent problem. Developers pull packages from npm, pip and cargo without checking licenses. Companies find out during acquisition due diligence that their codebase contains GPL code they never meant to ship under those terms. The mess only surfaces when the stakes get real: an audit, a lawsuit, an IPO.
Model cards have the same problem, plus one more. A license violation might cost money or force a rewrite. Deploying a model outside its intended use can hurt real people, through biased hiring decisions, flawed medical assessments or unreliable safety systems.
## When safety commitments bend under pressure
It gets worse when the organizations writing the cards are under pressure to move fast too.
Anthropic, the company that built its identity on AI safety, made headlines in February 2026 when it revised its Responsible Scaling Policy (RSP v3.0). The revision dropped its earlier commitment to "pause the scaling and/or delay the deployment of new models" when safety measures hadn't kept up with capabilities. As Business Insider reported, the company acknowledged that heightened competition and a lack of government regulation drove the change.
That's relevant here. If the most safety-focused lab is loosening its commitments under competitive pressure, what happens downstream? The model card might say "not recommended for high-stakes medical decisions," but the startup building a diagnostic tool doesn't read it. And the lab that wrote the card is now less likely to enforce that boundary with technical safeguards.
The line between "documented limitation" and "deployed capability" only holds if someone on the deployment side reads the documentation.
## What regulation is trying to do about it
The EU AI Act, fully applicable from August 2026, is the most ambitious attempt to turn model cards from suggestions into requirements. Under Article 53, providers of general-purpose AI models must keep detailed technical documentation, give it to downstream deployers and meet transparency obligations.
High-risk systems get stricter rules. Deployers must understand the systems they use, run impact assessments and keep their own documentation. The Practical AI Act Guide notes that the structure of model cards "greatly overlaps with the information required for the technical documentation of high-risk AI systems."
NIST has weighed in too. A March 2026 report on the challenges of monitoring deployed AI systems flagged "insufficient research on human-AI feedback loops" and "fragmented logging across distributed infrastructure" as major gaps. It confirms what builders already know: the distance between model documentation and deployed behavior is huge and poorly tracked.
Regulation only goes so far. The EU AI Act creates legal obligations, but compliance culture takes years. For most AI applications built today, outside the EU or below the high-risk threshold, the model card is still voluntary, and voluntarily ignored.
## What to check before shipping
Complaining that docs go unread is easy. More useful: if you had 15 minutes before deploying a model, what should you look at?
A practical minimum:
1. **Intended use and out-of-scope applications.** Every model card lists what the model was built for and what it wasn't. If your use case is in the "out of scope" section, take that seriously.
2. **Known limitations and failure modes.** Models fail in predictable ways, and the card usually lists them. Check whether any overlap with your app's critical paths.
3. **Evaluation data and benchmarks.** See what the model was tested on. If your users or data look nothing like the evaluation set, expect worse performance.
4. **Bias and fairness assessments.** If your app affects people differently by demographic, check whether the model was evaluated across those groups.
5. **Safety evaluations and red-team results.** Frontier system cards often include detailed safety testing. Skim the risk categories that match your use case.
6. **License and usage restrictions.** Some models restrict commercial use, specific industries or regions. These are legally binding whether anyone reads them or not.
7. **Training data provenance.** Knowing what the model was trained on helps you predict where it'll be confident and where it'll hallucinate.
None of this takes long. Model cards aren't impossibly dense. The developer workflow has no step for reading them.
## Aligning the humans
The philosophical alignment debate asks how we make sure AI systems pursue goals that benefit humanity. Fair question. It assumes we've solved a nearer one: making sure the humans deploying AI understand what they're deploying.
Model cards are the closest thing we have to a shared contract between model creators and deployers. They're an honest attempt at transparency, the lab saying what it knows about the system, including the parts that worry it.
The documentation is fine. The culture isn't. We've built an industry that rewards speed to deployment and treats due diligence as friction, where the fastest path from idea to production runs straight past the model card.
Fixing it doesn't need a philosophical breakthrough. It needs the same boring, practical work that eventually improved (somewhat) software security: checklists, code review gates, organizational norms, and regulation that puts consequences on negligence.
The model card is already written. Someone has to read it.
## References
1. Mitchell, M., Wu, S., Zaldivar, A., Barnes, P., Vasserman, L., Hutchinson, B., Spitzer, E., Raji, I.D. & Gebru, T. (2019). "Model Cards for Model Reporting." Proceedings of the Conference on Fairness, Accountability, and Transparency. [https://arxiv.org/abs/1810.03993](https://arxiv.org/abs/1810.03993)
2. Quercia, D. "The Model Card Mirage: The AI Model Risk Catalog paints an uncomfortable portrait." SocialDynamics, Medium. [https://medium.com/socialdynamics/the-model-card-mirage-the-ai-model-risk-catalog-paints-an-uncomfortable-portrait-df57c8f20ac1](https://medium.com/socialdynamics/the-model-card-mirage-the-ai-model-risk-catalog-paints-an-uncomfortable-portrait-df57c8f20ac1)
3. OpenAI. "GPT-4o System Card." [https://openai.com/index/gpt-4o-system-card/](https://openai.com/index/gpt-4o-system-card/)
4. Anthropic. "System Card: Claude Opus 4 & Claude Sonnet 4." [https://www.anthropic.com/claude-4-system-card](https://www.anthropic.com/claude-4-system-card)
5. Anthropic. "Responsible Scaling Policy Version 3.0." [https://www.anthropic.com/news/responsible-scaling-policy-v3](https://www.anthropic.com/news/responsible-scaling-policy-v3)
6. "Anthropic Downgrades its AI Safety Policy Amid Market Pressures." AI Business, February 2026. [https://aibusiness.com/generative-ai/anthropic-downgrades-its-ai-safety-policy](https://aibusiness.com/generative-ai/anthropic-downgrades-its-ai-safety-policy)
7. EU Artificial Intelligence Act. [https://artificialintelligenceact.eu/](https://artificialintelligenceact.eu/)
8. NIST. "Challenges to the Monitoring of Deployed AI Systems." NIST AI 800-4, March 2026. [https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.800-4.pdf](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.800-4.pdf)
9. Obar, J.A. & Oeldorf-Hirsch, A. "The Biggest Lie on the Internet: Ignoring the Privacy Policies and Terms of Service Policies of Social Networking Services." The Guardian, 2017. [https://www.theguardian.com/technology/2017/mar/03/terms-of-service-online-contracts-fine-print](https://www.theguardian.com/technology/2017/mar/03/terms-of-service-online-contracts-fine-print)
10. NVIDIA. "Enhancing AI Transparency and Ethical Considerations with Model Card++." [https://developer.nvidia.com/blog/enhancing-ai-transparency-and-ethical-considerations-with-model-card/](https://developer.nvidia.com/blog/enhancing-ai-transparency-and-ethical-considerations-with-model-card/)
11. Hugging Face. "Model Cards." [https://huggingface.co/docs/hub/model-cards](https://huggingface.co/docs/hub/model-cards)
12. "Model cards." Practical AI Act Guide. [https://practical-ai-act.eu/latest/engineering-practice/model-cards/](https://practical-ai-act.eu/latest/engineering-practice/model-cards/)
