---
title: "Smaller models already won"
date: "2026-04-17"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Models","Open Source","Memory","Hardware","Mobile","Google","Apple"]
---

The AI industry spent the last few years in an arms race of scale. More parameters, more GPUs, more data. The assumption was that bigger meant better. Then Google released TurboQuant, a memory compression technique that cuts key-value cache memory by 6x and speeds up inference by 8x with zero accuracy loss. It works on existing models like Gemma and Mistral with no retraining.
The next generation of AI is small, fast and deployable everywhere, not bigger.
## The compression era is here
TurboQuant, presented at ICLR 2026, compresses the KV cache to 3.5 bits per value while matching full 16-bit precision on standard benchmarks like LongBench and Needle in a Haystack. It builds on two techniques, Quantized Johnson-Lindenstrauss (QJL) and PolarQuant, to deal with memory overhead in vector quantization.
The impact was immediate. If you can do 6x more with the same RAM, inference economics change. Memory chip stocks fell the week it was announced. Micron, SanDisk and Western Digital all took a hit because the "we need more HBM" story cracked overnight.
TurboQuant is the most visible example of a bigger trend. MIT researchers recently introduced CompreSSM, which builds compression into training instead of bolting it on afterwards. As Daniela Rus, MIT professor and CSAIL director, put it: "Instead of training a large model and then figuring out how to make it smaller, CompreSSM lets the model discover its own efficient structure as it learns."
The three main compression methods, quantization, pruning and knowledge distillation, can now shrink models by 2 to 100x while keeping 90 to 99 percent of original performance. That's production-ready, not theory.
## Open source closed the gap
The moat around giant proprietary models is shrinking fast. As of April 2026, six major labs ship competitive open-weight models: Google with Gemma 4, Alibaba with Qwen 3.6 Plus, Meta with Llama 4, Mistral with Small 4, OpenAI with gpt-oss-120b, and Zhipu AI with GLM-5.
Gemma 4, gpt-oss-120b and GLM-5 all use permissive Apache 2.0 or MIT licences. Qwen uses Apache 2.0. Mistral Small 4 uses Apache 2.0. The best models are more and more free to use, modify and deploy.
DeepSeek dropped V4 with 1 trillion parameters and open weights, reportedly matching GPT-5.4 on several benchmarks. A Chinese lab, giving away a frontier-competitive model. Meanwhile Alibaba's Qwen has become probably the leading open model family, with stiff competition from Moonshot AI, [Z.AI](http://Z.AI) and others.
The question has moved from "who has the biggest model" to "who is smartest per FLOP". Chinese labs in particular have shown you don't need infinite compute to build world-class AI. You need better maths. Their models are beating American ones that cost ten times as much to train.
## On-device AI is the endgame
Smaller, more efficient models lead past cheaper cloud inference to no cloud at all.
Google's Gemma 4 E2B and E4B models handle text, image and audio on phones with 2 to 4 billion parameters under an Apache 2.0 licence. Bonsai 8B gets a 14x size reduction through 1-bit quantization and runs on consumer hardware without a GPU. Test-time compute strategies let Llama 3.2 1B with search beat the 8B model on hard queries.
The edge AI chip market is projected to pass \$80 billion by 2036, with cars and smartphones as the biggest uses. Apple, Google and Qualcomm already ship dedicated neural processing units in every new device. The hardware is there, waiting for software to catch up.
And software is catching up. Local fine-tuning means your phone could run a model tailored to your behaviour without sending data off the device. That helps with privacy and latency.
## The economics make it inevitable
The business case is simple. Smaller models mean cheaper inference, which means wider deployment, which means more revenue. When your margin depends on the cost per API call, running a 7 billion parameter model that covers 90 percent of use cases is far more profitable than sending everything through a 1 trillion parameter behemoth.
Gartner projects that by 2027, organizations will use small, task-specific models at least three times more than general-purpose LLMs. It's already happening. Companies looking for margin and seeing smaller gains from frontier models are moving to fine-tuned small models.
Xiaomi's MiMo-V2-Flash beats open-source models with two to three times more parameters on software engineering benchmarks, serves at around 150 tokens per second, and costs \$0.10 per million input tokens. Costs like that make AI viable for applications that weren't possible before.
## For builders
If you're building with AI today, stop defaulting to the biggest model available.
For most production work, a well-chosen small model with good compression will beat a frontier model on the things that matter: latency, cost, reliability and deployability. The 8B class has become very capable. The 70B class is overkill for most tasks. And with techniques like TurboQuant making it easy to run these on modest hardware, deploying has never been easier.
The edge comes from squeezing the best model into the smallest footprint that still does the job. The winners of the next phase won't have the most parameters. They'll ship the fastest, cheapest, most reliable inference to the most places.
Big models still have a place in frontier research, complex multi-step reasoning and new problem domains. For most production AI, the future is small, fast and everywhere.
## References
1. [TurboQuant: Redefining AI efficiency with extreme compression](https://research.google/blog/turboquant-redefining-ai-efficiency-with-extreme-compression/), Google Research
2. [Google's TurboQuant AI-compression algorithm can reduce LLM memory usage by 6x](https://arstechnica.com/ai/2026/03/google-says-new-turboquant-compression-can-lower-ai-memory-usage-without-sacrificing-quality/), Ars Technica
3. [Google's TurboQuant Compression Could Increase Demand For AI Memory](https://www.forbes.com/sites/tomcoughlin/2026/03/26/googles-turboquant-compression-could-increase-demand-for-ai-memory/), Forbes
4. [Google's TurboQuant Compression May Support Faster Inference, Same Accuracy on Less Capable Hardware](https://www.infoq.com/news/2026/04/turboquant-compression-kv-cache/), InfoQ
5. [New technique makes AI models leaner and faster while they're still learning](https://news.mit.edu/2026/new-technique-makes-ai-models-leaner-faster-while-still-learning-0409), MIT News
6. [Open-Source AI Landscape April 2026: Complete Guide](https://www.digitalapplied.com/blog/open-source-ai-landscape-april-2026-gemma-qwen-llama), Digital Applied
7. [SLMs vs LLMs in 2026: Why Businesses Are Choosing Smaller, Specialized AI Models](https://www.intelegain.com/slms-vs-llms-in-2026-why-businesses-are-choosing-smaller-specialized-ai-models/), Intelegain
8. [AI Chips for Edge Applications 2026-2036](https://www.idtechex.com/en/research-report/ai-chips-for-edge-applications/1148), IDTechEx
9. [On-Device LLMs in 2026: What Changed, What Matters, What's Next](https://www.edge-ai-vision.com/2026/01/on-device-llms-in-2026-what-changed-what-matters-whats-next/), Edge AI and Vision Alliance
10. [The Best Open-Source LLMs in 2026](https://www.bentoml.com/blog/navigating-the-world-of-open-source-large-language-models), BentoML
