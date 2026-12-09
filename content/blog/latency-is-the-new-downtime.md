---
title: "Latency is the new downtime"
date: "2026-03-29"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

Your app doesn't need to go down to lose users. It needs to be slow.
We've spent decades engineering for uptime. We built redundant systems, failover clusters, and health checks that page us at 3 AM. It worked, and real downtime, where your service is unreachable, is rare now. A new threshold has emerged. Users don't wait for error pages. They leave when things feel sluggish. In 2026, 500 milliseconds of latency can do the same damage that a 500 error did in 2016.
Latency is the new downtime.
## The moment you can feel it
Open a coding agent. Type a request. If the response starts streaming in 100 milliseconds, it feels like the tool is thinking alongside you. There's a flow to it, a rhythm between your intent and the machine's output. Now imagine the same request takes 800 milliseconds before anything appears on screen. The interface and the output are identical, but the experience is different. That 700-millisecond gap is where trust breaks down.
Research consistently shows that even sub-second delays change how users perceive quality. A 200-millisecond spike in p99 latency during a high-traffic sale has been directly correlated with drops in completed transactions. Every 100 milliseconds of added delay can reduce conversions by roughly 1% at enterprise scale. The human nervous system is remarkably sensitive to response time, and once users notice a delay, they blame the product for being broken, not busy.
## Streaming set the baseline
When ChatGPT launched, it introduced millions of people to streaming responses, tokens appearing one by one, almost immediately after hitting enter. That pattern reset expectations across the software industry.
Streaming works because of a psychological principle called perceived performance optimization. When users see partial output appearing immediately, their brains register the system as fast, even if the total generation time is the same as a non-streaming approach. The key metric is time to first token (TTFT), not total response time. A system that shows you something in 50 milliseconds and finishes in 3 seconds feels dramatically faster than one that shows nothing for 2 seconds and finishes in 2.5.
Every non-streaming endpoint now feels archaic by comparison, because users have come to expect immediate, progressive feedback. A traditional REST API that returns a complete JSON payload after a full second of processing feels like it's hanging, even if the total wall-clock time is reasonable. The expectation of instant feedback has leaked out of the chat interface and into every product interaction.
## Agentic workflows compound it
This matters most for anyone building with AI agents. A single LLM call might have acceptable latency on its own, maybe 200 to 400 milliseconds to first token. But agents don't make single calls. They reason, they call tools, they evaluate results, and they call more tools. Each step in an agentic workflow adds latency, and the effects multiply.
Consider a typical multi-step agent: the user asks a question, the agent reasons about which tools to use, makes a search API call, waits for results, processes them, decides it needs a database query, executes that, synthesizes everything, and finally streams a response. Five tool calls at 300 milliseconds each means 1.5 seconds of dead air before the user sees anything meaningful. That's an eternity when people expect tokens to start flowing immediately.

```mermaid
flowchart LR
  A["User asks"] --> B["Agent reasons"]
  B --> C["Search API call"]
  C --> D["Database query"]
  D --> E["Synthesize"]
  E --> F["Stream response"]
```

The research backs this up. Teams building multi-agent systems consistently report that latency, not accuracy, is their primary bottleneck. One engineering team documented how letting a single agent call twelve tools caused latency to explode well before accuracy degraded. Architectural decisions about agent design are latency decisions.
Narrow agents are faster agents. An agent designed to do one thing well, with a focused tool set and minimal reasoning steps, will always outperform a Swiss Army knife agent that needs to deliberate across a dozen capabilities. Constraining scope is a latency optimization as well as good design.
## Average latency is a lie
Most teams track average response time, which says almost nothing about actual user experience. If your average latency is 150 milliseconds but your p99 is 2 seconds, one out of every hundred users is having a terrible time. And those users remember.
P99 latency, the response time that 99% of requests stay under, captures the experience of the unlucky tail. It's the checkout that hangs just long enough for someone to close the tab. It's the coding agent that freezes for two seconds right when you're in a creative flow. The Google SRE handbook makes this point explicitly: while average latency might read 100 milliseconds at 1,000 requests per second, 1% of those requests might take 5 seconds.
The p99 problem is especially acute in AI applications because inference latency has high variance. Model serving under load, cold starts, cache misses on prompt prefixes, and variable input lengths all create long tails. A system that feels snappy 95% of the time but occasionally stalls for multiple seconds will erode user trust faster than one with consistently moderate latency.
The discipline of tracking p99, not just averages, changes how you architect systems. You start optimizing for the worst case under normal operating conditions rather than the happy path.
## Mitigations that work
Latency is an engineering problem with real solutions, not just a fact of physics.
**Edge computing and regional inference** are the most straightforward wins. Traditional architectures serve everything from centralized data centers, which means a user in Singapore might round-trip to a server in Virginia for every interaction. Distributing inference to locations geographically closer to users can reduce latency by 60 to 80% for global applications. As inference workloads shift from training-heavy centralized compute to distributed serving, edge deployment is becoming practical in ways it wasn't even two years ago.
**Speculative decoding** pairs a large target model with a lightweight draft model that quickly proposes several next tokens. The target model then verifies those proposals in a single forward pass. When predictions are accurate (and for many tokens they are, since lots of next tokens are obvious from context), the system generates multiple tokens at once, cutting latency without any impact on output quality. NVIDIA's research shows this can deliver up to 3x faster inference in practice.
**Speculative execution for agents** extends this idea to agentic workflows. Instead of waiting for the model to decide which tool to call and then executing that tool serially, you can predict likely next actions and launch them in parallel. If the prediction is right, the result is ready instantly. If not, you discard the speculative work. Research on speculative actions in agentic systems has demonstrated up to 55% accuracy in next-action prediction, translating to significant end-to-end latency reductions.
**Parallel tool execution** is the low-hanging fruit that many teams miss. If an agent needs to call a search API and a database query, and those calls are independent, run them simultaneously. This alone can cut multi-step agent latency in half.
## The model size trade-off
Capability and speed pull against each other. Larger models are generally more capable, but they're also slower to start generating tokens and more expensive to serve. Smaller, purpose-built models have predictable cost curves, lower TTFT, and can run on more modest infrastructure, including at the edge.
For most production use cases, choose fast. A fine-tuned small model that handles your specific task in 50 milliseconds beats a frontier model that takes 500 milliseconds to deliver marginally better output. Users grade your responses on feel, not a benchmark, and feel is dominated by speed.
Large models still have genuine use cases where general knowledge and deep reasoning matter, complex analysis, open-ended creative work, multi-domain synthesis. For the focused, repetitive tasks that make up the bulk of production AI workloads, classifying tickets, extracting fields, summarizing content, generating structured output, smaller models consistently win on the metric that matters most: how fast the user gets their answer.
The practical approach is to match model size to task complexity. Use the smallest model that meets your quality bar, and measure quality in the context of actual user workflows, not abstract benchmarks.
## First paint matters again
Web development is shifting the same way. Server-side rendering is making a comeback, and the AI era is part of the reason.
When your application's primary value comes from AI-generated content, the time to first meaningful paint is everything. A server-rendered page can show the user a complete initial view immediately, while a client-side rendered app needs to download JavaScript, execute it, make API calls, and then render. That extra round trip, which might have been acceptable for a static dashboard, is painful when users expect the instant feedback they get from streaming AI interfaces.
Frameworks like Next.js, Nuxt.js, and Phoenix LiveView have made SSR the default again. As one developer put it, server-side rendering never really went away, but the web is finally remembering why it was the default. First paint and SEO are still better when markup comes from the server, and most applications don't need a client router, global state, or a 200-kilobyte hydration bundle. They just need partial HTML swaps.
The AI era is accelerating this trend because 47% of mobile traffic now originates from AI-powered search interfaces, and those systems prioritize instantly parseable, structured content. If your content requires JavaScript execution to render, it's effectively invisible to AI discovery.
## The new reliability standard
We spent two decades building systems that don't go down, and we mostly won. The next fight is building systems that don't feel slow.
This means treating latency budgets with the same seriousness as uptime SLAs. It means tracking p99, not averages. It means choosing narrow agents over general ones, small models over large ones when quality allows it, and edge deployment over centralized inference. It means streaming by default and rendering on the server.
The bar for "working" has moved. Availability is table stakes, and speed is the new reliability.
## References
1. [Latency effects on user experience: evaluating distributed search systems](https://www.glean.com/perspectives/latency-effects-on-user-experience-evaluating-distributed-search-systems), Glean
2. [What actually reduced latency in our production systems](https://medium.com/@systemdesignwithsage/what-actually-reduced-latency-in-our-production-systems-b3119fafde13), System Design with Sage, 2026
3. [Performance First UX 2026: Architecting for Revenue and Speed](https://wearepresta.com/performance-first-ux-2026-architecting-for-revenue-and-speed/), Presta, 2026
4. [The 2026 Latency War: Why Sub-50ms Delivery Defines the Next Generation of Digital Experience](https://www.edgenext.com/resources/blog/the-2026-latency-war-why-sub-50ms-delivery-defines-the-next-generation-of-digital-experience), EdgeNext
5. [What Is P99 Latency?](https://aerospike.com/blog/what-is-p99-latency/), Aerospike
6. [AI Agent Latency 101: How do I speed up my AI agent?](https://blog.langchain.com/how-do-i-speed-up-my-agent/), LangChain
7. [Understanding AI Agent Latency and Performance](https://www.mindstudio.ai/blog/ai-agent-latency-performance/), MindStudio, 2026
8. [Building Responsive AI: A Practical Guide to Optimizing Agent Latency](https://medium.com/@yuxiaojian/building-responsive-ai-a-practical-guide-to-optimizing-agent-latency-7364e12937af), Xiaojian Yu
9. [An Introduction to Speculative Decoding for Reducing Latency in AI Inference](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/), NVIDIA
10. [Speculative Actions: A Lossless Framework for Faster Agentic Systems](https://arxiv.org/abs/2510.04371), arXiv
11. [SLMs vs. LLMs: Why Smaller AI Models Win in Business](https://thenewstack.io/slms-vs-llms-why-smaller-ai-models-win-in-business/), The New Stack
12. [How Web Application Development Is Transforming in 2026](https://www.agilesoftlabs.com/blog/2026/01/how-web-application-development-is), AgileSoft Labs
13. [2026 AI story: Inference at the edge, not just scale in the cloud](https://www.rdworldonline.com/2026-ai-story-inference-at-the-edge-not-just-scale-in-the-cloud/), R&D World
14. [SSR for Mobile Apps: AI Discovery and Edge Performance](https://medium.com/@expertappdevs/server-side-rendering-ssr-for-mobile-apps-ai-discovery-edge-performance-15ba65269cca), Expert App Devs, 2026
15. [Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/), Google SRE Book
