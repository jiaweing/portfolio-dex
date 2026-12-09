---
title: "Automating customer support"
date: "2026-05-02T17:37:00.000+08:00"
lastEdited: "2026-05-02T10:48:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: ["Agents","LLMs","Hallucinations","Safety","Anthropic","Claude"]
---

Every time I have to deal with an automated customer support system, a small part of me dies. The technology isn't bad in theory. Most companies just deploy it in the worst possible way, at the worst possible time, for the worst possible reasons.
As a customer, nothing is more infuriating than being stuck in a chatbot loop when you have a real problem. The data agrees: a 2026 Qualtrics report found nearly one in five consumers who used AI for customer service got zero benefit from it, a failure rate almost four times higher than for AI use in general.
Automation itself is fine. The way companies use it is the problem.
## The simple stuff is fine
I'm not anti-automation. If I need to check an order status, reset a password or find a return policy, a well-built bot does it faster than a human. If the answer lives in an FAQ or a help doc, let the machine serve it. Everyone wins.
Automation's sweet spot is what the industry calls "tier-1 queries": simple, repetitive questions with clear answers. Klarna's AI assistant reportedly handles 66% of customer inquiries this way, and when it works, resolution drops from minutes to seconds.
No complaints there.
## Where it falls apart
Trouble starts the moment things get even slightly complicated. Real customer problems aren't neat decision trees. They involve overlapping business rules, edge cases, exceptions to exceptions, and context that needs actual judgment.
Say you have a billing dispute involving a promotional rate, a mid-cycle plan change, and a refund policy that changed last month. No bot is getting through that cleanly. A 2026 survey found 75% of customers feel chatbots struggle with complex issues, and 55% get frustrated when bots keep asking questions without fixing anything.
Air Canada learned this the hard way. Its chatbot told a grieving customer he could book a flight and apply for a bereavement fare refund within 90 days. That wasn't the airline's policy. The bot made it up. The customer sued, and Air Canada argued the chatbot was a "separate legal entity" responsible for its own actions. The tribunal, unsurprisingly, called that nonsense and ruled against them.
When your AI is inventing company policy for grieving customers, no amount of prompt engineering will save you.
## Even humans get it wrong
Customer support is hard. Trained human agents mess up too. They misread policies, give inconsistent answers, and sometimes just don't know the edge case you're asking about.
If humans struggle with complexity, there's no reason to expect a language model, which works by predicting the next plausible token, to do better. Not unless every scenario, business rule and exception has been carefully written down.
## The SOP problem
If your company has rock-solid standard operating procedures for every situation (every edge case documented, every policy clear, every exception catalogued), then yes, a bot can probably handle it. You've turned support into a lookup problem, and machines are great at lookup problems.
Most companies don't have that. Not even close. Their policies are scattered across wikis, Slack threads, and the heads of senior agents who've been around for years. The institutional knowledge behind great support is exactly the kind that's hardest to write down.
Klarna found this out after going all-in on AI customer service. It replaced roughly 700 human agents, celebrated the savings, then watched customer satisfaction tank. CEO Sebastian Siemiatkowski admitted publicly that cost had been "too predominant" an evaluation factor and that the company needed to reinvest in human support quality. By mid-2025, Klarna was rehiring human agents in a gig-style setup, basically admitting AI-only had failed.
## The outsourcing trap
Automation isn't the only way companies cut corners on support. Outsourcing to teams with no context on your product, your internal systems or your customers is about as bad.
When your support agent doesn't understand your codebase, your internal tools or the details of your business rules, they're a human chatbot reading scripts they barely follow. Customers notice right away. You ask a specific question about a specific feature and get a generic answer that could apply to any product.
Look at Anthropic and GitHub right now. Anthropic, which builds some of the most sophisticated AI in the world, has users on Hacker News saying it's "impossible to get customer support" and that the support AI is "terrible." Users paying \$100 a month for Claude Code say their only escalation path is posting on GitHub Issues and hoping someone sees it. GitHub itself is struggling with reliability, with repeated outages as AI-driven workloads overwhelm its infrastructure, and its support hasn't kept up with the frustration.
These are deeply technical companies whose customers have deeply technical problems. Generic support, automated or outsourced, can't handle that.
## What actually works
The companies getting this right build hybrid systems where humans and machines each do what they're good at.
Bots take the simple, repetitive, well-documented stuff. Humans take the complex, ambiguous, emotional stuff. And there's always a clear path between the two. The moment a problem goes past what the bot can do, the handoff to a human should be instant and smooth.

```mermaid
flowchart LR
    A[Customer query] --> B{"Simple and documented?"}
    B -->|Yes| C[Bot answers]
    B -->|No| D[Human who knows the product]
    C -->|Bot is stuck| D
```

That means investing in three things most companies skip:
1. **Documentation of every business rule and edge case.** If you can't explain it clearly to a human, you definitely can't explain it to a bot.
2. **Support agents who actually understand the product.** Not script-readers. People with real domain knowledge who can use judgment.
3. **Escalation paths that don't feel like punishment.** When a customer needs a human, they should get one without fighting through five layers of "Did you try turning it off and on again?"
The Qualtrics report said it bluntly: "Too many companies are deploying AI to cut costs, not solve problems, and customers can tell the difference."
## The real cost of bad support
Companies love measuring cost per ticket and average handle time. Those are easy to optimize. Harder to measure, and far more important, is the customer who quietly leaves after a terrible support experience and never comes back.
A study cited by Sprinklr found that when automation fails and human agents have to step in, performance slows by 17.7% because the agents have lost the basic skills they need. Leaning too hard on automation doesn't just hurt customers. It weakens your whole support operation.
Klarna, Air Canada and dozens of other companies show that automation without understanding is dangerous. If you don't understand what your customers need and what your support team actually does, automating it just scales your dysfunction faster.
The best support I've ever had came from people who clearly knew the product inside out and had the authority to actually fix my problem. No script, no bot, no "let me transfer you." Competence and empathy. Until AI can do both, the smartest move is to work out which problems deserve a human and make sure those humans are damn good at their jobs.
## References
1. Qualtrics, "2026 Customer Experience Trends Report" [https://www.qualtrics.com/articles/customer-experience/global-consumer-experience-trends/](https://www.qualtrics.com/articles/customer-experience/global-consumer-experience-trends/)
2. Twig, "Disadvantages of AI in Customer Service: 7 Real Risks (2026)" [https://www.twig.so/blog/understanding-the-risks-of-putting-ai-in-customer-support](https://www.twig.so/blog/understanding-the-risks-of-putting-ai-in-customer-support)
3. Ars Technica, "Air Canada must honor refund policy invented by airline's chatbot" [https://arstechnica.com/tech-policy/2024/02/air-canada-must-honor-refund-policy-invented-by-airlines-chatbot/](https://arstechnica.com/tech-policy/2024/02/air-canada-must-honor-refund-policy-invented-by-airlines-chatbot/)
4. The Guardian, "Air Canada ordered to pay customer who was misled by airline's chatbot" [https://www.theguardian.com/world/2024/feb/16/air-canada-chatbot-lawsuit](https://www.theguardian.com/world/2024/feb/16/air-canada-chatbot-lawsuit)
5. Bloomberg, "Klarna Slows AI-Driven Job Cuts With Call for Real People" [https://www.bloomberg.com/news/articles/2025-05-08/klarna-turns-from-ai-to-real-person-customer-service](https://www.bloomberg.com/news/articles/2025-05-08/klarna-turns-from-ai-to-real-person-customer-service)
6. Forbes, "Why The Impact Of AI On Customer Support Isn't What Leaders Expected" [https://www.forbes.com/councils/forbestechcouncil/2026/04/02/why-the-impact-of-ai-on-customer-support-isnt-what-leaders-expected/](https://www.forbes.com/councils/forbestechcouncil/2026/04/02/why-the-impact-of-ai-on-customer-support-isnt-what-leaders-expected/)
7. Sprinklr, "Customer Service Challenges in the Age of AI" [https://www.sprinklr.com/blog/customer-service-challenges/](https://www.sprinklr.com/blog/customer-service-challenges/)
8. CNBC, "'I hate customer-service chatbots': The consumer-AI refund relationship is off to a rocky start" [https://www.cnbc.com/2026/04/01/ai-chatbot-customer-service-complaints-refunds.html](https://www.cnbc.com/2026/04/01/ai-chatbot-customer-service-complaints-refunds.html)
9. GitHub Blog, "An update on GitHub availability" [https://github.blog/news-insights/company-news/an-update-on-github-availability/](https://github.blog/news-insights/company-news/an-update-on-github-availability/)
10. The Pragmatic Engineer, "The Pulse: AI load breaks GitHub" [https://newsletter.pragmaticengineer.com/p/the-pulse-github-breaks](https://newsletter.pragmaticengineer.com/p/the-pulse-github-breaks)
