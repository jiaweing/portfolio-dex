---
title: "What is agent engineering?"
date: "2026-04-07T17:39:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

We went from basic LLMs to prompt engineering to context engineering, and now everyone is talking about **agent engineering**. Each step felt like a revolution at the time. What comes next, and have we hit the ceiling of what software alone can do?

```mermaid
flowchart LR
  A["Basic LLMs"] --> B["Prompt engineering"]
  B --> C["Context engineering"]
  C --> D["Agent engineering"]
  D --> E["Hardware?"]
```

## The evolution of talking to AI
Early large language models were impressive but clumsy. You typed something in, you got something back, and if it was wrong, you tried again with different words. That was the era of basic LLM usage, a glorified guessing game with a very smart autocomplete.
Then came **prompt engineering**, the realization that *how* you asked mattered enormously. Researchers and practitioners discovered that carefully structured prompts, few-shot examples, and chain-of-thought reasoning could improve output quality a lot. A whole discipline grew around crafting the right input. Multi-shot prompting gave models examples to learn from in-context. Chain-of-thought prompting encouraged models to reason step by step rather than jump straight to an answer.
But prompt engineering had limits. You were still working within a single interaction, manually crafting every instruction. The context window was a fixed resource, and you had to be clever about what went into it.
## Context engineering
By mid-2025, a new term gained traction: **context engineering**. As Anthropic described it, building with language models became "less about finding the right words and phrases for your prompts, and more about answering the broader question of what configuration of context is most likely to generate the model's desired behavior."
Context engineering moved beyond crafting individual prompts. It focused on the entire information architecture surrounding a model, including retrieval-augmented generation (RAG), memory systems, structured templates, tool-aware prompts, and scratchpads for intermediate reasoning. Instead of prompt engineers, the industry started talking about **context architects** who design data flow, retrieval logic, and prompt orchestration for complex systems.
Models keep getting stronger, faster and cheaper, but no amount of raw capability replaces the need for well-structured memory, environment, and feedback. As the team at Manus put it, "how you shape the context ultimately defines how your agent behaves."
## What is agent engineering?
Agent engineering is the next step. LangChain defines it as "the iterative process of harnessing LLMs into reliable systems." That undersells it. Agent engineering is a full discipline with three pillars:
**Product thinking** defines the scope and shapes agent behavior. This means writing detailed prompts (often hundreds or thousands of lines), understanding the job the agent needs to do, and defining evaluations that test whether the agent performs as intended.
**Engineering** builds the infrastructure for production readiness. This includes writing tools for agents to use, developing UI/UX for agent interactions with streaming and interrupt handling, and creating runtimes that handle durable execution, human-in-the-loop pauses, and memory management.
**Data science** measures and improves agent performance over time through evaluations, A/B testing, monitoring, and reliability metrics.
Agent engineering treats AI systems as *autonomous actors* rather than text completers. Agents don't just respond to prompts. They plan, use tools, maintain state across interactions, and take actions in the real world.
## The rise of agents
2025 was widely dubbed "the year of the agent." IBM and Morning Consult surveyed 1,000 developers building AI applications for enterprise, and 99% said they were exploring or developing AI agents. The hype was big, and so was the reality check.
As Yi Zhou wrote on Medium, "the mistake was never believing agents would matter. The mistake was believing they would arrive fully formed." What many labeled the year of the agent was always going to be something more like the **decade** of the agent. Building real engineering disciplines takes time. Civil engineering did not emerge from stronger materials alone. Software engineering did not emerge from faster hardware. Autonomous systems will not emerge from better language models by themselves.
Each leap requires a shift from capability to discipline, from "we can build this" to "we know how to build this safely, repeatedly, and at scale." That shift is still underway. Agentic AI is projected to power everything from autonomous research assistants to advanced customer service solutions, self-healing data pipelines, and multi-agent ecosystems that coordinate like teams of specialists.
## Agents might be the final form of AI software
Agents may be the last big step in AI *software*. We have gone from raw models to engineered prompts to engineered context to engineered agents. Each step added a layer of sophistication around the same core technology, large language models. Agents feel like the natural endpoint of that progression because they encompass everything that came before. An agent still needs good prompts, good context, and good models. It just wraps them in autonomy, tool use, and persistent state.
If that is true, the next frontier is **hardware**, not another software abstraction.
## The future is physical
The largest capital investment in human history is flowing into physical infrastructure. In 2025 alone, hyperscalers invested \$325 billion in AI data centers and infrastructure. By 2026, Alphabet, Amazon, Meta, and Microsoft collectively plan to spend over \$600 billion in capital expenditure, with more than 75% directed toward AI infrastructure. McKinsey estimates that a total of \$6.7 trillion will be spent globally on AI infrastructure by 2030.
The entire Apollo Program cost \$300 billion in inflation-adjusted dollars. The Manhattan Project cost \$30 billion. No previous human undertaking matches the scale of what is being built right now to power AI.
The hardware story goes past data centers. **Humanoid robots** are having their moment.
## The robot race
**Tesla Optimus** is the most high-profile humanoid robot project. Tesla is set to unveil Optimus Gen 3, with initial production expected later in 2026 and plans for public sales by the second half of 2027. Wall Street analyst Dan Ives projects Tesla could reach a \$2 trillion market cap by end of 2026 and \$3 trillion by end of 2027, driven largely by full self-driving and robotics growth.
Tesla is far from alone. **Figure AI** raised over \$1 billion at a \$39 billion valuation. **Physical Intelligence** secured \$400 million from backers including Jeff Bezos. **SoftBank** agreed to acquire ABB's robotics division for \$5.375 billion. Chinese companies like **XPeng**, **UBTech Robotics** (with their Walker S2), and **Estun Automation** (with the Codroid 02) are pushing hard into the space. South Korea's **Rainbow Robotics** developed the RB-Y1 semi-humanoid. The global robotics funding surpassed \$10.3 billion in 2025, the highest since 2021.
The broader global robotics market is expected to grow from \$76 billion in 2023 to \$218 billion by 2030, according to GlobalData. The surgical robotics market alone is projected to reach \$14.45 billion in 2026.
## Hardware always wins
Every major computing revolution eventually becomes a hardware story. The internet era needed fiber optic cables, routers, and server farms. Mobile needed chips small enough and efficient enough for pockets. Cloud computing needed massive data centers. And AI needs GPUs, custom accelerators, nuclear power plants, and eventually physical robots to operate in the real world.
**Nvidia** has dominated the GPU market powering AI training and inference. The market is shifting, though. **Broadcom** anticipates its AI revenue doubling, with custom AI processor shipments projected to increase 44% in 2026 compared to 16% growth in GPU shipments. Companies are increasingly investing in custom silicon, and data center operators are upgrading power distribution from 208V to 415V to handle the energy demands.
The AI industry is driving a resurgence in **nuclear energy** interest, with 71 reactors under construction globally and Bloomberg Intelligence predicting U.S. nuclear capacity may grow by 63% by 2050. Global data center infrastructure spending is on course to surpass \$1 trillion annually by 2030.
## Two chapters
The AI story has two chapters. The first, the one we have been living through, is software: better models, prompts, context and agents. That chapter is maturing fast.
The second is hardware: the physical infrastructure to run agents at scale, and the robots that let agents act in the real world. It is just beginning, and the investment numbers suggest it will be far larger.
Agent engineering is a real discipline that is still being defined, combining product thinking, engineering and data science. But agents running on screens are half the story. The other half is agents on legs, arms and wheels, powered by trillion-dollar infrastructure being built right now.
## References
1. LangChain, "Agent Engineering: A New Discipline," [https://blog.langchain.com/agent-engineering-a-new-discipline/](https://blog.langchain.com/agent-engineering-a-new-discipline/)
2. LangChain, "State of AI Agents," [https://www.langchain.com/state-of-agent-engineering](https://www.langchain.com/state-of-agent-engineering)
3. Anthropic, "Effective Context Engineering for AI Agents," [https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
4. Manus, "Context Engineering for AI Agents: Lessons from Building Manus," [https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus](https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus)
5. Yi Zhou, "2025 Overpromised AI Agents. 2026 Demands Agentic Engineering," [https://medium.com/generative-ai-revolution-ai-native-transformation/2025-overpromised-ai-agents-2026-demands-agentic-engineering-5fbf914a9106](https://medium.com/generative-ai-revolution-ai-native-transformation/2025-overpromised-ai-agents-2026-demands-agentic-engineering-5fbf914a9106)
6. IBM, "AI Agents in 2025: Expectations vs. Reality," [https://www.ibm.com/think/insights/ai-agents-2025-expectations-vs-reality](https://www.ibm.com/think/insights/ai-agents-2025-expectations-vs-reality)
7. Neo4j, "Why AI Teams Are Moving From Prompt Engineering to Context Engineering," [https://neo4j.com/blog/agentic-ai/context-engineering-vs-prompt-engineering/](https://neo4j.com/blog/agentic-ai/context-engineering-vs-prompt-engineering/)
8. Forbes, "10 AI Predictions For 2026," [https://www.forbes.com/sites/robtoews/2025/12/22/10-ai-predictions-for-2026/](https://www.forbes.com/sites/robtoews/2025/12/22/10-ai-predictions-for-2026/)
9. Yahoo Finance, "Top Robotics Stocks That Could Drive Impressive Returns in 2026," [https://finance.yahoo.com/news/top-robotics-stocks-could-drive-151200525.html](https://finance.yahoo.com/news/top-robotics-stocks-could-drive-151200525.html)
10. Yahoo Finance, "Prediction: Tesla's Optimus Robot Will Transform the Stock by the End of 2026," [https://finance.yahoo.com/news/prediction-teslas-optimus-robot-transform-002500014.html](https://finance.yahoo.com/news/prediction-teslas-optimus-robot-transform-002500014.html)
11. The Motley Fool, "8 Best Robotics Stocks to Buy in 2026," [https://www.fool.com/investing/stock-market/market-sectors/information-technology/robotics-stocks/](https://www.fool.com/investing/stock-market/market-sectors/information-technology/robotics-stocks/)
12. The Motley Fool, "GPUs Are So 2025, This Is 2026's Hottest Trend," [https://www.fool.com/investing/2025/12/30/gpus-are-so-2025-this-is-2026s-hottest-trend-for-t/](https://www.fool.com/investing/2025/12/30/gpus-are-so-2025-this-is-2026s-hottest-trend-for-t/)
13. IoT Analytics, "Data Center Infrastructure Market," [https://iot-analytics.com/data-center-infrastructure-market/](https://iot-analytics.com/data-center-infrastructure-market/)
14. Deloitte, "2026 Global Hardware and Consumer Tech Industry Outlook," [https://www.deloitte.com/us/en/insights/industry/technology/technology-media-telecom-outlooks/hardware-consumer-tech-outlook.html](https://www.deloitte.com/us/en/insights/industry/technology/technology-media-telecom-outlooks/hardware-consumer-tech-outlook.html)
