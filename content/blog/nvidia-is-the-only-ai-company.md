---
title: "NVIDIA is the only AI company"
date: "2026-03-21"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

NVIDIA just wrapped GTC 2026 and Jensen Huang reminded everyone that while the rest of the industry argues about model benchmarks, NVIDIA sells the infrastructure they all depend on. Picks and shovels works when you're the only credible supplier.
With \$1 trillion in projected purchase orders for Blackwell and Vera Rubin through 2027, 86% of data center GPU revenue, and a software moat that has been compounding for two decades, NVIDIA isn't competing with OpenAI or Anthropic or Google. It's taxing them.
## The GTC 2026 signal
Jensen Huang's keynote at GTC 2026 ran nearly three hours. The headline was a staggering projection: purchase orders for Blackwell and Vera Rubin chips could reach \$1 trillion through 2027, doubling last year's \$500 billion estimate. Vera Rubin ships in Q3 2026 with HBM4 support. Rubin Ultra follows in the second half of 2027.
The more revealing moment was smaller. NVIDIA unveiled a new inference-focused chip built on technology licensed from Groq for a reported \$20 billion. As AI computing matures and shifts from training to always-on inference, NVIDIA isn't waiting for the market to move. It's buying the pieces it doesn't already own and folding them in.
Huang also walked through "every single layer" of AI, from accelerated computing and networking to storage, software, and models. NVIDIA doesn't just sell chips. It wants to define the entire physical plant of the AI economy.
## The platform company thesis
Some companies build AI products and some sell the means to build them. OpenAI, Anthropic, and Google DeepMind are in the first category. NVIDIA is squarely in the second, and it's a far better business.
In fiscal Q3 2026, NVIDIA posted \$51.2 billion in data center revenue alone, representing 90% of the company's total \$57 billion quarter. Every major AI lab, every hyperscaler, every startup training a model is writing checks to NVIDIA. When Elon Musk's xAI needed to build the world's most powerful training system, Colossus 2, it used NVIDIA GB200 chips. There was no meaningful alternative.
NVIDIA doesn't need to win the model race. It doesn't need to figure out product-market fit for chatbots or agents. It just needs demand for compute to keep growing, and every trend in AI points in that direction. As Huang put it at GTC: "If they could just get more capacity, they could generate more tokens, their revenues would go up."
The AI companies are NVIDIA's distribution channel.
## Why CUDA is more durable than any model lead
The real moat is software, not hardware. CUDA, NVIDIA's parallel computing platform, has been building ecosystem depth since 2006. Two decades of optimization, documentation, libraries, and developer muscle memory have created a lock-in unlike anything in the model layer.
Model leads are fleeting. GPT-4 was state of the art for months, not years. Claude, Gemini, and open-source alternatives keep narrowing the gap. A model moat depends on staying ahead in a race where the track is getting shorter.
CUDA's moat works differently. It's embedded in university curricula, research workflows, production infrastructure, and millions of lines of existing code. Teams spend the majority of their time on DevOps and optimization rather than model development. Switching costs aren't just financial, they're cognitive. An entire generation of ML engineers thinks in CUDA.
Forbes reported in March 2026 that NVIDIA holds 86% of data center GPU revenue, down slightly from 90% in 2024. That gentle decline looks like progress for competitors until you realize the overall market is expanding so fast that NVIDIA's absolute revenue keeps climbing. The pie is growing faster than the slice is shrinking.
## The counter-narrative: AMD and custom silicon
AMD is the most credible GPU challenger. At CES 2026, CEO Lisa Su unveiled the full MI400 lineup, with the MI450 shipping in Q3 2026 and promising up to 10x performance gains over the MI300X in some applications. AMD claims comparable compute to NVIDIA's Vera Rubin with 1.5x higher memory capacity and scale-out bandwidth. The MI500, built on a 2nm process with HBM4E memory, is already slated for 2027.
The commitments are real. OpenAI signed on for 6 gigawatts of AMD Instinct GPUs over multiple years. Oracle plans to deploy 50,000 AMD AI chips. Those are real commitments.
Then there's custom silicon. Google's TPU v6e offers up to 4x better performance per dollar compared to NVIDIA's H100 for large language model training. Anthropic committed to hundreds of thousands of Google TPUs in late 2025. AWS deployed over 500,000 Trainium2 chips for Anthropic's model training, the largest non-NVIDIA AI cluster in production. The New York Times reported in January 2026 that Amazon and Google are eating into NVIDIA's chip supremacy, with Broadcom's CEO disclosing \$10 billion in Google chip sales to Anthropic alone.
For high-volume inference workloads where you're running the same model repeatedly at massive scale, TPUs and Trainium can offer meaningfully better cost-per-token economics. Some companies are quietly making the switch.
But training new frontier models still requires NVIDIA. Inference is being commoditized. Training is not. And NVIDIA keeps moving the goalpost with annual hardware refreshes. Huang calls himself "Chief Revenue Destroyer" because each generation intentionally obsoletes the last. Competitors aren't just chasing a moving target, they're chasing one that accelerates.
## Intel's mobile moment, and whether NVIDIA could fumble
The better analogy is Intel, not AMD.
Intel dominated the PC era so completely that it couldn't imagine a world where the next compute platform wouldn't run on x86. Then mobile happened, ARM ate the market, and Intel spent a decade trying to catch up. The lesson: monopolies don't fall because a competitor builds a better version of the same thing. They fall when the game changes entirely.
Could NVIDIA have an Intel moment? The scenario would look something like this: inference becomes the dominant workload, specialized ASICs optimized for specific model architectures outperform general-purpose GPUs on cost and latency, and the CUDA ecosystem advantage erodes as higher-level abstractions (like PyTorch's hardware-agnostic backends) reduce switching costs.
There are early signals. Groq's inference chips were compelling enough for NVIDIA to license the technology for \$20 billion rather than compete against it. Hyperscalers collectively plan to invest \$660 billion in AI infrastructure in 2026, and some fraction of that is going to proprietary silicon specifically to reduce NVIDIA dependency.
But the timeline matters. NVIDIA's annual product cycle, its willingness to cannibalize its own hardware, and the sheer depth of CUDA integration mean competitors need to be not just better but dramatically better to justify the switching cost. Intel's fumble was a decade of denial. NVIDIA, so far, shows no signs of complacency.
## What this means for indie builders
If NVIDIA controls supply, it controls the pace of AI progress, and that has real consequences for anyone building outside the hyperscaler bubble.
GPU scarcity is already biting. NVIDIA confirmed ongoing GeForce RTX 50 Series shortages through fiscal 2027 due to a global memory crisis. Gaming GPU production has been cut 30-40%, and prices are climbing. Data center GPUs are even harder to come by for small teams. When NVIDIA prioritizes trillion-dollar hyperscaler contracts, indie developers and small startups are at the back of the queue.
This creates a two-tier AI economy. Well-funded companies with multi-year NVIDIA contracts can train and iterate freely. Everyone else is constrained by whatever compute they can rent at market rates, rates that NVIDIA's pricing power keeps elevated.
The practical response for small teams is increasingly to avoid the training game entirely. Fine-tune open-source models on rented compute. Use inference-optimized providers where AMD and custom silicon competition is actually driving prices down. Build at the application layer where the marginal cost of compute matters less than taste, speed, and product intuition.
The irony is that NVIDIA's dominance might be the strongest argument for the open-source model ecosystem. If you can't afford to train your own frontier model, you need someone else to release theirs. And you need inference to be cheap, which means you need NVIDIA's competitors to succeed, at least in that segment.
## Where that leaves NVIDIA
NVIDIA doesn't ship chatbots or agents or AI-powered products. It ships the substrate on which all of those things run. That's a stronger position than any of its customers hold, and it's likely to remain so for the foreseeable future.
The open question is whether the AI economy NVIDIA enables will be accessible to more than the largest players. Right now that's uncertain.
## References
1. CNBC, "Nvidia GTC 2026: CEO Jensen Huang sees \$1 trillion in orders for Blackwell and Vera Rubin," March 2026. [Link](https://www.cnbc.com/2026/03/16/nvidia-gtc-2026-ceo-jensen-huang-keynote-blackwell-vera-rubin.html)
2. CNBC, "2 of our biggest takeaways from Nvidia CEO Jensen Huang's GTC keynote speech," March 2026. [Link](https://www.cnbc.com/2026/03/16/2-of-our-biggest-takeaways-from-nvidia-ceo-jensen-huangs-gtc-keynote-speech.html)
3. Quartz, "Jensen Huang says the next AI boom belongs to inference," March 2026. [Link](https://qz.com/nvidia-gtc-2026-jensen-huang-keynote-takeaways)
4. Forbes, "The CUDA Power Play: Nvidia Is Investing \$26 Billion In OpenAI Models," March 2026. [Link](https://www.forbes.com/sites/jonmarkman/2026/03/12/the-cuda-power-play-nvidia-is-investing-26-billion-in-openai-models/)
5. Trending Topics, "Nvidia Bets \$26 Billion on Open-Source AI to Build a New Moat Next to CUDA," March 2026. [Link](https://www.trendingtopics.eu/nvidia-bets-26-billion-on-open-source-ai-to-build-a-new-moat-next-to-cuda/)
6. Forbes, "Nvidia Is The Only Logical Choice For Any Massive AI Project," December 2025. [Link](https://www.forbes.com/sites/jonmarkman/2025/12/23/nvidia-is-the-only-logical-choice-for-any-massive-ai-project/)
7. TechPowerUp, "AMD Positions Instinct MI400 Against NVIDIA Vera Rubin, MI500 Coming in 2027," 2026. [Link](https://www.techpowerup.com/342826/amd-positions-instinct-mi400-against-nvidia-vera-rubin-mi500-coming-in-2027)
8. Data Center Dynamics, "AMD unveils full MI400 product lineup," January 2026. [Link](https://www.datacenterdynamics.com/en/news/amd-unveils-full-mi400-product-lineup-claims-mi500-chips-will-deliver-1000x-increase-in-ai-performance/)
9. The New York Times, "Amazon and Google Eat Into Nvidia's A.I. Chip Supremacy," January 2026. [Link](https://www.nytimes.com/2026/01/29/technology/amazon-google-nvidia-chips-competition.html)
10. CNBC, "Nvidia Blackwell, Google TPUs, AWS Trainium: Comparing top AI chips," November 2025. [Link](https://www.cnbc.com/2025/11/21/nvidia-gpus-google-tpus-aws-trainium-comparing-the-top-ai-chips.html)
11. Introl, "AI Accelerators Beyond GPUs," 2026. [Link](https://introl.com/blog/ai-accelerators-beyond-gpus-tpu-trainium-gaudi-cerebras)
12. CNET, "Nvidia GTC: Everything We Learned About AI, Claws, CPUs and Robotics This Week," March 2026. [Link](https://www.cnet.com/news-live/nvidia-gtc-2026-live-blog-updates/)
13. Yahoo Finance, "Should You Buy AMD Stock Before the MI400 Launch?" 2026. [Link](https://finance.yahoo.com/news/buy-amd-stock-mi400-launch-182315989.html)
