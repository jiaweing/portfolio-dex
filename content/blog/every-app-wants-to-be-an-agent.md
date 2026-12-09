---
title: "Every app wants to be an agent"
date: "2026-04-11"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Open any SaaS marketing page in 2026 and you'll find the same line: "Now with agentic AI." Salesforce has agents. Notion has agents. Your project management tool, CRM, email client, even your expense tracker all want to be agents now.
Most of what's sold as "agentic AI" is automation with a language model in the loop. The gap between agentic marketing and agentic reality is the main tension of this AI cycle.
## What "agentic" means
The word gets used so loosely that it needs a definition. An AI agent, in any meaningful sense, takes a goal, breaks it into steps, carries those steps out with tools, and handles failures on its own. It decides what to do next based on what just happened. It adapts.
Google Cloud defines agentic AI as "an advanced form of artificial intelligence focused on autonomous decision-making and action," as opposed to traditional AI that "primarily responds to commands or analyzes data." MIT Sloan researchers describe agents as systems that can "act and make decisions in a way a human might," beyond the generate-and-respond pattern of generative AI.
That's a high bar, and most products calling themselves agentic don't clear it.
## The agentwashing problem
A 2026 survey on agentic orchestration found that 71% of organizations say they use AI agents, but only 11% have reached production. Worse, 80% of what organizations call "agents" are chatbots or simple LLM calls with basic prompts. Huge investment, very little actual autonomy.
It's also a legal problem. Debevoise & Plimpton, a major law firm, published a note in March 2026 warning that "agent washing" creates "heightened securities disclosure risk beyond traditional AI washing." Once companies market AI agents as drivers of growth and efficiency, loose or inflated claims about autonomy can be tested in court. The hype is loud enough that regulators are paying attention.
"Agentic" is the new "AI-powered", a label slapped on anything that runs in a loop. Most of these products are cron jobs with GPT.
## Why most agentic products fail in practice
Gartner predicts that over 40% of agentic AI projects will be canceled by the end of 2027 because of rising costs, unclear business value or weak risk controls. MIT research is even harsher: 95% of AI pilots don't survive contact with the real world.
The reasons are predictable. OutSystems' 2026 report lists them: constantly changing APIs, incomplete or messy data, conflicting business rules, complicated identity and permission models, and non-deterministic behavior that leads to unpredictable results. Demos look spectacular. Production breaks them.
The "universal agent" that plans your quarter, writes your code, runs your calendar and negotiates your contracts is still a fantasy. What works in production is narrow and deliberately constrained.
## The agents that are shipping
In 2026 the agents quietly succeeding are narrow ones that do one thing well, not grand systems that run your business.
GitHub Copilot doesn't try to be your whole engineering team. It suggests code, runs in agent mode to plan and execute inside a codebase, and hands work off asynchronously. It can create code changes but can't merge them, and that limit is part of the design.
Cursor works the same way: deep integration with the coding workflow, strong context awareness, always scoped to what the developer is doing. These tools tighten the developer's feedback loop instead of replacing the developer.
Notion's agents follow the same pattern. They work inside a defined workspace, with explicit permissions, on specific databases and pages. They're scoped on purpose, because that's what makes them reliable, even though the technology could do more.
"One agent, one job" is beating the Swiss-army-knife approach. The agents that ship have clear boundaries.
## The security crisis
If every app becomes an agent, every app gets autonomous access to your data. That's the part that should keep CISOs up at night.
McKinsey reports that 80% of organizations have already run into risky behavior from AI agents, including improper data exposure and unauthorized system access. Gartner predicts that by 2028, 25% of enterprise GenAI applications will have at least five minor security incidents a year, up from 9% in 2025.
Security researchers call the core issue the "root permissions" problem. When an agent can act for a human across several systems, every step in the chain is a risk surface. A human employee might pause when something seems off. An agent executes anyway.
OutSystems found that 94% of organizations worry AI sprawl is adding complexity, technical debt and security risk. Only 12% use a centralized platform to manage it. Permission sprawl, where every agentic integration gets broad access just to work, is the next big security crisis, and most organizations are sleepwalking into it.
Ken Johnson, CTO of DryRun Security, puts it this way: "Autonomy plus authority creates behavioral risk, not just code risk." The best implementations limit authority on purpose. Security agents can explain why a change is risky but need human approval to act. Incident response agents can gather context but can't remediate alone.
## Jevons paradox for agents
Making agents cheaper and easier to build gives you more of them.
Jevons paradox, the 19th-century observation that more efficient coal use led to more coal consumption, applies directly here. When Satya Nadella shared the concept's Wikipedia page after DeepSeek's efficiency breakthrough, that was his point: "As AI gets more efficient and accessible, we will see its use skyrocket."
Organizations now manage an average of 50 endpoints per business process, and that number grows 14% a year. Every process that gets an agent brings new monitoring, orchestration and governance work, so the complexity moves from code to orchestration.
So the edge in 2026 won't come from having the best models, which are commoditizing fast. It'll come from orchestration: how you design agent interactions, escalation paths, failure handling and governance. The IBM community frames it well. The winners will be the organizations that can manage the explosion of agents, not just deploy them.
## The honest middle ground
Agentic AI isn't worthless, and some agentic products are genuinely useful. My problem is the label inflation.
The value is software that's more adaptive and context-aware. A tool that can break down a task, pull from several data sources and change its approach based on results is better than one that only answers prompts.
Calling every LLM-powered automation an "agent" waters the word down and sets expectations nobody can meet. The companies that win this cycle will be the ones building boring, reliable, narrow agents that do real work, not the ones with the best press releases.
The agentic future we're being sold is still a long way from the one we live in. The gap will close when tooling, security models and orchestration catch up to the ambition, not because every app stuck an "agent" label on its existing automation.
Until then, when a SaaS company tells you its product is now "agentic," ask one question: can it take a goal, plan the steps, carry them out, and recover from failure on its own? If the answer is "well, sort of," you're looking at a cron job with GPT.
## References
1. [Agentic AI, explained](https://mitsloan.mit.edu/ideas-made-to-matter/agentic-ai-explained), MIT Sloan School of Management
2. [What is agentic AI?](https://cloud.google.com/discover/what-is-agentic-ai), Google Cloud
3. [Agent Washing: Disclosure Risks in the Emerging Market for AI Agents](https://www.debevoise.com/insights/publications/2026/03/agent-washing-disclosure-risks-in-the-emerging), Debevoise & Plimpton LLP, March 2026
4. [I read "2026 State of Agentic Orchestration & Automation Report"](https://www.reddit.com/r/AI_Agents/comments/1qdh21i/i_read_2026_state_of_agentic_orchestration/), Reddit summary of industry report
5. [Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027), Gartner, June 2025
6. [Agentic AI Goes Mainstream in the Enterprise, but 94% Raise Concern About Sprawl](https://www.businesswire.com/news/home/20260407749542/en/Agentic-AI-Goes-Mainstream-in-the-Enterprise-but-94-Raise-Concern-About-Sprawl-OutSystems-Research-Finds), OutSystems via BusinessWire, April 2026
7. [The Enterprise AI Reality Check: 10 Predictions for 2026](https://www.outsystems.com/blog/posts/2026-enterprise-ai-predictions/), OutSystems
8. [Deploying agentic AI with safety and security](https://www.mckinsey.com/capabilities/risk-and-resilience/our-insights/deploying-agentic-ai-with-safety-and-security-a-playbook-for-technology-leaders), McKinsey & Company
9. [Agentic AI Is Changing The Security Model For Enterprise Systems](https://www.forbes.com/sites/heatherwishartsmith/2026/03/07/agentic-ai-is-changing-the-security-model-for-enterprise-systems/), Forbes, March 2026
10. [Gartner Predicts 25% of All Enterprise GenAI Applications Will Experience At Least Five Minor Security Incidents Per Year By 2028](https://www.gartner.com/en/newsroom/press-releases/2026-04-09-gartner-predicts-25-percent-of-all-enterprise-gen-ai-applications-will-experience-at-least-five-minor-security-incidents-per-year-by-2028), Gartner, April 2026
11. [Why the AI world is suddenly obsessed with Jevons paradox](https://www.npr.org/sections/planet-money/2025/02/04/g-s1-46018/ai-deepseek-economics-jevons-paradox), NPR Planet Money
12. [Agentic AI Beyond the Hype: What 2026 Actually Looks Like from the Trenches](https://community.ibm.com/community/user/discussion/agentic-ai-beyond-the-hype-what-2026-actually-looks-like-from-the-trenches), IBM Community
13. [The Agentic AI Revolution: 7 Breakthroughs Reshaping Tech in April 2026](https://www.switas.com/articles/the-agentic-ai-revolution-7-breakthroughs-reshaping-tech-in-april-2026), Switas
