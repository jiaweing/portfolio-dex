---
title: "Nobody reads the terms of service"
date: "2026-03-28"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

In one month, three tools I use every day rewrote the rules. GitHub Copilot announced it would start using interaction data from Free, Pro and Pro+ users to train AI models, with an opt-out deadline of April 24. Google's Gemini API costs reportedly tripled overnight for some developers around March 16, with no warning. ChatGPT's usage limits now move with "system conditions," a phrase vague enough to mean anything. Meanwhile cPanel quietly pushed through another 8 to 15 percent price hike for 2026.
None of these changes needed my approval. None started a negotiation. I woke up, checked the news, and found the tools I depend on had quietly changed the terms of our relationship.
It's a pattern.
## The biggest lie on the internet
A 2017 Deloitte survey found 91 percent of consumers accept terms of service without reading them. Among 18 to 34 year olds it's 97 percent. A 2019 Pew Research Center study said the same thing: only 9 percent of adults always read privacy policies before agreeing. In a controlled experiment, York University researchers found only a quarter of participants even opened the terms of a fictional social network, and those who did spent about a minute skimming thousands of words before clicking "I agree."
We all know this. We joke about it. "I have read and agree to the terms" might be the most common lie in digital history. It stops being funny when you think about what it means: billions of people entering binding agreements they've never read, with companies that can change them whenever they like.
The terms of service is the contract, not a formality. And we sign it blind.
## The asymmetry of investment
This hurts developers and creators most, because we don't use these tools casually. We build on them. We spend hundreds of hours setting up workflows, writing integrations, building muscle memory and shaping our whole creative or technical process around one platform.
Think about what depending on GitHub Copilot means. Your coding patterns adapt to it. Your speed estimates assume it. Your team's onboarding assumes it. You write code differently because you know the AI will fill gaps. That's deep integration.
Same with any tool that becomes part of your day. ChatGPT for research and drafting. Gemini for API calls in production. A hosting panel for your servers. Each one is accumulated investment: money, but also time, knowledge and process design.
Then they change the deal.
GitHub decides your interaction data now trains its models. Google triples your API costs over a weekend. OpenAI throttles you based on unspecified "system conditions." They post a blog, update the terms, and give you a few weeks to accept or leave.
You spent months building around their tool. They spent a paragraph changing the terms.
## What changed with Copilot
Copilot is worth a closer look because it shows the pattern clearly. On March 25, 2026, GitHub announced updates to its Privacy Statement and Terms of Service. From April 24, interaction data (inputs, outputs, code snippets and associated context) from Copilot Free, Pro and Pro+ users will be used to train AI models.
There's an opt-out. Go to settings, find the Privacy section, and turn off "Allow GitHub to use my data for AI model training." If you opted out before, your choice is kept.
But the default is opt-in. Do nothing and your data gets used. GitHub is counting on the same behavior the Deloitte study found. Most people won't read the announcement. Most who read it won't change their settings. Most who mean to change them will forget.
It isn't malicious. GitHub's chief product officer Mario Rodriguez frames it as making the product better for everyone, and technically it does. More training data generally means better AI. But quietly changing defaults and relying on user inertia shows the power imbalance built into every terms of service.
Copilot Business and Enterprise users are exempt, of course. Pay enterprise rates and you get room to negotiate. Be an individual and you get a checkbox buried in settings.
## The Gemini surprise
Gemini is a different flavor of the same problem. Around March 16 to 17, 2026, developers on the Google AI Developers Forum started reporting unexpected cost increases. One said their cost per unit of credit roughly tripled overnight, from about 100,000 units of credit per dollar to about 35,000, with no change in usage.
Same number of requests. Same models. The billing shifted. Developers who had budgeted on months of steady pricing suddenly watched costs balloon with no warning.
That's the risk of building on any platform with usage-based pricing and the right to change rates on its own. Your financial planning is only as stable as their pricing page, and that page can change any time.
## The pattern is the point
This is how platforms behave under the standard SaaS model. The terms of service gives companies the legal right to change pricing, features, data policies and usage limits at will. Most include a line like: "We may update these terms from time to time. Continued use of the service constitutes acceptance of the updated terms."
Translation: we can change anything, and if you keep using the product, you agreed.
It's the system working as designed. Every SaaS product you use works this way. The only variables are how aggressively each company uses that right and how much notice it gives.
Some conditions speed it up. When a company needs revenue growth, prices go up. When AI training data becomes strategically valuable, data policies expand. When infrastructure costs rise, usage limits tighten. When a company gets acquired, everything's on the table.
You're not a party to any of these decisions. You're subject to them.
## The individual version of vendor lock-in
Enterprises understand vendor lock-in well. They have procurement teams to negotiate contracts, secure data portability and keep power over vendors. They demand SLAs, pricing caps and termination clauses.
Individual developers and creators get none of that. We click "I agree" and hope. Our lock-in is behavioral, not contractual. Habit, accumulated configuration and the cost of relearning a new tool and rebuilding our workflows keep us where we are.
Behavioral lock-in may be stronger than the contractual kind because we don't see it as lock-in. We call it preference. We say "I like this tool." We mean "I'm deeply dependent on this tool and would lose weeks of productivity if it disappeared."
The tools know. Every onboarding flow, integration and feature that embeds the tool deeper into your workflow raises switching costs from the company's point of view. That's business. It also means that by the time a company changes its terms in a way you hate, leaving really hurts.
## A framework for managing tool dependency
None of this means stop using SaaS tools. That's not realistic, and many of them are excellent. Use them with open eyes and a plan for when things change, because they will.
**Audit your critical dependencies.** List every tool that would cause real disruption if its pricing, features or data policies changed tomorrow. Be honest about how embedded each one is. The ones that scare you most need the most attention.
**Read the terms, or at least the changes.** You don't need to read every word of every privacy policy. But when a tool you depend on announces a policy change, read the announcement. Work out what changed, what it means for you and what your options are. A few minutes can save you a nasty surprise.
**Know your alternatives.** You don't need to actively use an alternative to every tool. You should know they exist and roughly what switching would take. For AI coding assistants, that might mean trying a different one now and then. For hosting, it might mean understanding what self-hosting looks like. The goal is knowing you can switch, not switching constantly.
**Export your data regularly.** If a tool offers export, use it periodically. You may not be leaving, but leaving is only possible if your data is portable. A tool that holds your data hostage has unlimited power over you.
**Diversify where it counts.** For non-critical tools, one vendor is fine. For tools touching your core workflow, data, code or communication, consider whether spreading the load or keeping a self-hosted fallback is worth the overhead.
**Favor tools with open-source cores.** Between two comparable options, lean toward the one with an open-source foundation. Open-source tools aren't always better, but they can't change the deal on you the same way. If the company behind an open-source project changes direction, you fork the code and keep going. If a proprietary SaaS changes direction, you're along for the ride.
## The social contract we pretend exists
There's an unwritten social contract between tool makers and users. We believe that if we pay for a product (or give our data to a free one), the company won't radically change the deal without good reason and fair warning. We believe existing users will be grandfathered into reasonable terms. We believe they'll put trust ahead of short-term revenue.
None of that is written down. It's not in the terms of service. The terms of service explicitly overrides it. The legal document says: we can change anything. The social contract says: but you won't, right?
Most of the time companies honor it. Most terms changes are minor and reasonable. But "most of the time" isn't "always," and the exceptions tend to hit at the worst moment, when you're most dependent and least prepared.
The tools you love are businesses first, and businesses follow incentives that may not match yours. Use them fully, but the "I agree" button is a signature on a contract only one side can rewrite.
## References
1. GitHub, "Updates to GitHub Copilot interaction data usage policy," March 25, 2026. [https://github.blog/news-insights/company-news/updates-to-github-copilot-interaction-data-usage-policy/](https://github.blog/news-insights/company-news/updates-to-github-copilot-interaction-data-usage-policy/)
2. GitHub, "Updates to our Privacy Statement and Terms of Service: How we use your data," March 25, 2026. [https://github.blog/changelog/2026-03-25-updates-to-our-privacy-statement-and-terms-of-service-how-we-use-your-data/](https://github.blog/changelog/2026-03-25-updates-to-our-privacy-statement-and-terms-of-service-how-we-use-your-data/)
3. The Register, "GitHub: We going to train on your data after all," March 26, 2026. [https://www.theregister.com/2026/03/26/github_ai_training_policy_changes/](https://www.theregister.com/2026/03/26/github_ai_training_policy_changes/)
4. MorganCDIP, "URGENT: The cost of API access has increased since March 16-17, 2026," Google AI Developers Forum, March 20, 2026. [https://discuss.ai.google.dev/t/urgent-the-cost-of-api-access-has-increased-since-march-16-17-2026/134859](https://discuss.ai.google.dev/t/urgent-the-cost-of-api-access-has-increased-since-march-16-17-2026/134859)
5. BentoML, "ChatGPT Usage Limits: What They Are and How to Get Rid of Them," March 2026. [https://www.bentoml.com/blog/chatgpt-usage-limits-explained-and-how-to-remove-them](https://www.bentoml.com/blog/chatgpt-usage-limits-explained-and-how-to-remove-them)
6. Underhost, "cPanel Price Increase 2026: What It Means for Your Hosting," October 2025. [https://underhost.com/blog/cpanel-price-increase-2026-what-it-means-for-your-hosting/](https://underhost.com/blog/cpanel-price-increase-2026-what-it-means-for-your-hosting/)
7. Deloitte, "91 percent of consumers accept terms of service without reading them," Business Insider, November 2017. [https://www.businessinsider.com/deloitte-study-91-percent-agree-terms-of-service-without-reading-2017-11](https://www.businessinsider.com/deloitte-study-91-percent-agree-terms-of-service-without-reading-2017-11)
8. Pew Research Center, "Americans' attitudes and experiences with privacy policies and laws," November 2019. [https://www.pewresearch.org/internet/2019/11/15/americans-attitudes-and-experiences-with-privacy-policies-and-laws/](https://www.pewresearch.org/internet/2019/11/15/americans-attitudes-and-experiences-with-privacy-policies-and-laws/)
9. The Guardian, "Click to agree with what? No one reads terms of service, studies confirm," March 2017. [https://www.theguardian.com/technology/2017/mar/03/terms-of-service-online-contracts-fine-print](https://www.theguardian.com/technology/2017/mar/03/terms-of-service-online-contracts-fine-print)
10. Forbes, "Companies Continue To Shift Away From SaaS," February 2026. [https://www.forbes.com/sites/cio/2026/02/19/companies-continue-to-shift-away-from-saas/](https://www.forbes.com/sites/cio/2026/02/19/companies-continue-to-shift-away-from-saas/)
