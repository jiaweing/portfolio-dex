---
title: "The era of local AI"
date: "2026-04-01T16:22:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Everyone talks about cloud AI. Fewer people talk about the AI you can run *on your own machine*. No cloud, no API keys, no monthly bill. Local AI got good while nobody was looking. This post covers how we got here, what makes it work, and how to get the most out of it.
## What is an LLM, and what are parameters?
A large language model (LLM) is a neural network trained on huge amounts of text to predict the next word in a sequence. The "large" refers to the number of **parameters**. Parameters are the numbers, mostly weights and biases, that the model learns during training. They hold everything the model "knows" about language.
When a model is described as "7B" or "70B," that means 7 billion or 70 billion parameters. More parameters usually means the model can pick up more complex patterns, handle nuanced prompts, and produce better output. It also means more memory, more compute, and more cost to run.
GPT-4 is estimated to have over a trillion parameters. Running that takes data center hardware. That's the problem local AI has to solve.
## Knowledge distillation: teaching small models to think big
If large models are too expensive to run locally, can you move their intelligence into smaller ones? That's what **knowledge distillation** does.
The idea, formalized by Geoffrey Hinton, Oriol Vinyals, and Jeff Dean in 2015, works like a teacher and a student. A large "teacher" model produces not just final answers but probability distributions across all possible outputs. A smaller "student" model is trained to copy those distributions instead of only learning from raw training data.
The teacher's output carries more information than a plain right-or-wrong label. When the teacher says "this word has an 80% chance of being right, but these other words have 10% and 5%," the student learns how concepts relate, not just the answers. You end up with a small model that punches well above its weight.

```mermaid
flowchart LR
  D[Training data] --> T[Large teacher model]
  T -->|"probabilities, not just answers"| S[Small student model]
  S --> H[Runs on consumer hardware]
```

That's the bridge to local AI. Llama, Qwen, Phi, and Gemma have all benefited from distillation, which brings frontier-level reasoning down to sizes that fit on consumer hardware.
## Enter local AI
Thanks to distillation and other compression tricks, there are now models that run entirely on your laptop, desktop, or phone. No internet needed.
What you get:
- **Privacy**: Your data never leaves your device. No prompts logged to a server, no conversations used for training. For legal documents, medical notes, or proprietary code, that's a big deal.
- **Security**: No data in transit means nothing to intercept. You control the whole pipeline.
- **Cost**: After the hardware, inference is free. No per-token pricing, no subscriptions, no rate limits.
- **Offline**: Local models work on a plane, in a cabin, anywhere without a connection.
- **Speed**: No network round-trip, so lower latency for a lot of tasks.
[Ollama](https://ollama.com), [LM Studio](https://lmstudio.ai), and [llama.cpp](https://github.com/ggerganov/llama.cpp) have made setup almost trivial. One command downloads and runs a model.
### A note on prompt injection
Local models are not immune to prompt injection. If you feed a local model outside input, like web pages, emails, or user-submitted text, an attacker can craft that input to manipulate it. The more tools you hand the model (file access, browsing, code execution), the bigger the attack surface. Being off the cloud doesn't make you safe.
## Running on CPU: it actually works now
Many local models now run *entirely on CPU*. No GPU. llama.cpp is optimized for CPU inference, and Intel's Advanced Matrix Extensions (AMX) add hardware acceleration on newer chips.
A quantized 7B model usually needs 4 to 7 GB of RAM, which most modern laptops have. It won't match a dedicated GPU, but for drafting text, answering questions, or summarizing documents, CPU speed is good enough.
You don't need a gaming rig or a workstation card. A reasonably modern computer with 16 GB of RAM runs useful models today.
## Fine-tuning your own model with Unsloth
Want a model built for your specific use case? Fine-tuning used to need expensive GPU clusters. [Unsloth](https://unsloth.ai) changed that.
Unsloth is an open-source framework that makes fine-tuning up to 30x faster with 90% less memory than standard approaches. It does this by hand-deriving the compute-heavy math and writing custom GPU kernels. You can fine-tune on Google Colab's free tier, or locally with as little as 3 GB of VRAM using LoRA (Low-Rank Adaptation).
The process is simple: prepare a dataset of question-answer pairs, pick a base model, run the training script. Unsloth supports supervised fine-tuning (SFT), preference optimization (DPO, ORPO), and reinforcement learning (GRPO). You get a model that knows your domain, your terminology, and your preferred output format.
## Context is everything
Local models aren't dumb. They need more context.
Big cloud models can make up for vague prompts with sheer parameter count and training data. Small local models need you to meet them halfway. The gap between a useless answer and a great one usually comes down to how much context you give.
Instead of zero-shot prompting (a bare instruction with no examples), try this:
- **Give examples**: Show the model what good output looks like before asking for its own.
- **Provide reference material**: Paste in the relevant documents, code, or data. Local models do well when they have the right material to work with.
- **Use tools**: Hook the model up to web search, workspace search, file systems, email, or local documents. The more it can retrieve, the better it gets.
- **Be specific**: Don't say "write me an email." Say "write a professional email to a client explaining that the project deadline is moving from March 15 to April 1, and the reason is a dependency on the vendor's API update."
The more tools and context a local model has, the closer it gets to cloud quality. For most everyday work, a well-set-up local model with good context is good enough.
## Vision and tool calling: how far we have come
Two areas have improved a lot in local models: **vision** and **tool calling**.
### Vision
Qwen 2.5 VL, Phi-4 Multimodal, and the LLaVA variants can process images alongside text. They describe photos, read text from screenshots, interpret charts, and understand UI layouts. Apple's Foundation Models framework, introduced at WWDC 2025, brings on-device vision straight into iOS apps. Local vision models are useful for pulling data off receipts, reading handwritten notes, or analyzing product images.
### Tool calling
Tool calling lets a model decide when to call external functions, like searching the web, running code, or querying a database, instead of only generating text. GPT-OSS, Qwen3, and Llama 4 show strong tool calling even at smaller sizes. Unsloth has a full guide for setting it up with local models, including running Python, executing terminal commands, and chaining multiple tool calls.
Put vision and tool calling together and a local model stops being a text generator. It becomes an assistant that can see your screen, read your files, look things up, and take actions.
## Quantization: compressing models without losing the plot
Quantization is how big models fit on consumer hardware. It compresses neural networks.
### How it works
During training, parameters are usually stored as 16-bit floating point numbers (FP16). Quantization lowers that precision to 8, 4, or even 2 bits per parameter. A 7B model in FP16 takes about 14 GB of memory. At 4-bit it drops to roughly 4 GB.
### Understanding GGUF quantization labels
If you've browsed model downloads on Hugging Face, you've seen labels like Q4_K_M or Q5_K_S. Here's what they mean:
- **Q** means quantized, followed by the bit count. Q4 is 4-bit, Q8 is 8-bit.
- **K** means "K-quant," a newer method using a two-level scheme of super-blocks and sub-blocks for better accuracy. K-quants are faster and more accurate than the legacy methods and are the default choice today.
- The suffix, **_S** (small), **_M** (medium), or **_L** (large), describes the mix of quantization types across the model's layers. More important layers get higher precision. _L keeps more quality but uses more memory. _S compresses harder.
There are also **I-quants** (IQ2_XXS, IQ3_S) that use importance matrices for more efficient compression at very low bit counts.
### The tradeoffs
Quantization isn't free. Less precision means a less capable model:
- **Q8**: Nearly indistinguishable from full precision.
- **Q6_K**: Very good quality. A sweet spot if you have the memory.
- **Q4_K_M**: The most popular choice. Good balance of quality and size.
- **Q3_K** and below: Noticeable degradation. The model may struggle with complex reasoning or make more errors.
Rule of thumb: quantize as little as your hardware lets you.
## Mixture of Experts: more brain, less cost
**Mixture of Experts (MoE)** changes how you should think about model size. Instead of using every parameter for every input, an MoE model has several specialized "expert" sub-networks and a router that picks which experts handle each token.
DeepSeek popularized the approach with its DeepSeekMoE paper in January 2024. It introduced fine-grained expert segmentation (more, smaller experts for flexible combinations) and shared expert isolation (dedicated experts for common knowledge, to cut redundancy). Their DeepSeek-V3 and R1 models, at 236 billion total parameters but only 21 billion active, showed MoE can deliver frontier-level performance at a fraction of the inference cost.
For local AI, the split matters. An MoE model's *active* parameter count sets its memory bandwidth needs during inference. Its *total* parameter count sets how much it knows. Meta's Llama 4 Scout uses MoE to deliver GPT-4-class quality in a package that runs on a single consumer GPU. You get the knowledge of a much bigger model at the compute cost of a much smaller one.
The catch: you still need enough memory to hold all the experts, even if only a few are active at once. The model file stays large. The compute per token stays manageable.
## What can you actually run today?
A rough guide based on hardware as of early 2026:
### On a smartphone (iPhone 17, flagship Android)
Modern phones have 8 to 12 GB of RAM and increasingly capable neural processing units (NPUs). Mobile memory bandwidth sits around 50 to 90 GB/s.
- **Practical range**: Up to about **3B to 4B parameters** at Q4.
- **Examples**: Gemma 3 1B/3B, Phi-4 Mini (3.8B), Qwen 2.5 3B, SmolLM2.
- **Performance**: Fine for simple tasks, summarization, quick Q&A, and short drafts. Apple's Foundation Models framework runs inference natively on iOS.
### On a desktop or laptop
A typical machine with 16 to 32 GB of RAM, or a discrete GPU with 8 to 24 GB of VRAM, handles much larger models.
- **16 GB RAM (CPU only)**: Up to about **7B to 8B parameters** at Q4.
- **24 GB VRAM (e.g., RTX 4090)**: Up to about **14B parameters** at Q4, or 7B at Q8. With aggressive quantization, even 30B+ models fit.
- **32 GB+ RAM/VRAM**: Comfortable for **14B models** and MoE models like Llama 4 Scout.
- **Examples**: Llama 3.3 8B, Qwen 2.5 7B/14B, Mistral 7B, DeepSeek-R1 distilled variants, GPT-OSS 20B.
- **Performance**: At 7B to 14B on a good GPU, expect 30 to 80+ tokens per second. Faster than you can read.
For most desktop users the sweet spot is **7B to 14B parameters**: strong general-purpose ability with comfortable speed on normal hardware.
## Where this leaves us
The models aren't perfect. They're smaller than frontier cloud models and they'll struggle with the hardest reasoning. But with distillation, quantization, MoE, and tools like Unsloth, useful, private, free AI now runs on hardware you already own. Give it context, tools, and a decent prompt and it handles most everyday work.
## References
1. Hinton, G., Vinyals, O., & Dean, J. (2015). "Distilling the Knowledge in a Neural Network." [arXiv:1503.02531](https://arxiv.org/abs/1503.02531)
2. DeepSeek-AI. (2024). "DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models." [arXiv:2401.06066](https://arxiv.org/abs/2401.06066)
3. Chandra, V. & Krishnamoorthi, R. (2026). "On-Device LLMs: State of the Union, 2026." [Meta AI Research](https://v-chandra.github.io/on-device-llms/)
4. Unsloth AI. "Fine-tuning LLMs Guide." [Unsloth Documentation](https://unsloth.ai/docs/get-started/fine-tuning-llms-guide)
5. Unsloth AI. "Tool Calling Guide for Local LLMs." [Unsloth Documentation](https://unsloth.ai/docs/basics/tool-calling-guide-for-local-llms)
6. Apple Newsroom. (2025). "Apple's Foundation Models framework unlocks new intelligent app experiences." [Apple](https://www.apple.com/newsroom/2025/09/apples-foundation-models-framework-unlocks-new-intelligent-app-experiences/)
7. GGUF Quantization Methods Overview. [Reddit r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ba55rj/overview_of_gguf_quantization_methods/)
8. Micro Center. "Run AI Locally: The Best LLMs for 8GB, 16GB, 32GB Memory and Beyond." [Micro Center](https://www.microcenter.com/site/mc-news/article/best-local-llms-8gb-16gb-32gb-memory-guide.aspx)
