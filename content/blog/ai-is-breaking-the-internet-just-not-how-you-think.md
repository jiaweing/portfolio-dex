---
title: "Everything’s going down"
date: "2026-04-02T13:00:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

The web has been breaking a lot lately. Vercel is down. GitHub is down. Claude is down. Cloudflare is down. AWS is down.
Say "AI is breaking the internet" and people picture Skynet or a rogue chatbot. What's happening is far more boring, and more worrying. AI is wearing down the web's reliability through two quieter forces that feed each other: the bots consuming it and the code building it.
## The bots are eating the web alive
AI bots now make up roughly 52% of all global web traffic. More than half the requests hitting servers worldwide come from crawlers scraping content to feed large language models, not from people browsing.
These aren't your friendly Googlebot politely following robots.txt. AI crawlers from OpenAI, Anthropic, Google and a growing swarm of smaller players are aggressive. Fastly reported that 80% of AI bot traffic comes from data fetcher bots that can push a site's traffic to 10 to 20 times normal within minutes. One hosting provider documented a single user's site getting hit with 30TB of bandwidth in a month, all from AI bots.
Wikimedia reported that 65% of its most expensive traffic comes from bots. Shared hosting is buckling under the "noisy neighbor" effect, where heavy bot activity on one account crashes other sites on the same server that have perfectly normal human traffic.
This is happening now, at scale, and it's making the whole web less reliable for everyone.
## AI-generated code is shipping bugs faster than ever
The other half of the problem is harder to see and possibly more dangerous. AI coding tools have made developers very fast. Speed without quality just gets you to failure sooner.
A study of 470 open-access GitHub repos found AI-generated code creates 1.7 times as many bugs as human-written code. Plenty of them are serious: AI produced 1.3 to 1.7 times more critical and major issues. Sonar calls this the "Engineering Productivity Paradox." There's so much AI-generated code that manual review can't keep up, and quality problems slip through at a rate those processes were never designed to catch.
It shows up in production. Internal Amazon documents, seen by CNBC and the Financial Times, named "Gen-AI assisted changes" as a factor in a rising trend of incidents. A December AWS outage reportedly happened after engineers let Amazon's own AI coding tool, Kiro, make changes to production systems. Amazon later called it "user error," but the pattern is obvious.
Stack Overflow said it plainly: AI coding agents promise speed but get tripped up by the errors they introduce.
## The numbers don't lie
Here's what's been happening to the services I rely on every day.
GitHub had 37 incidents in February 2026 alone. Incident frequency is up 23%. At one point in 2025, uptime fell below 90%, which is shockingly bad for a platform millions of developers depend on. In December 2025 alone it had five separate incidents degrading performance, from Kafka misconfigurations to Copilot model latency to runner timeouts caused by network packet loss.
AWS US-EAST-1 had an outage lasting over 15 hours, which took Vercel down with it because Vercel runs on AWS. Cloudflare had a November 2025 outage lasting up to 6 hours that hit 20 to 28% of global traffic, then another in December that hit 28% of HTTP traffic.
That's a pattern, not a run of bad luck.
## Centralization makes everything worse
The internet was designed to be decentralized and resilient. If one node went down, traffic routed around it. Over time we've packed the whole web into a handful of providers.
When AWS US-EAST-1 goes down, it doesn't just take out Amazon's services. It takes out Vercel, which takes out thousands of websites and apps. Cloudflare carries so much global traffic that one bad config file can break a quarter of the internet. GitHub is the single source of truth for most of the world's source code and CI/CD pipelines.
We built a web full of single points of failure, then piled AI on top to hit those points harder than ever.
Crawler traffic adds constant background load to infrastructure that was already running hot. AI-generated code deployed on these platforms brings in subtle bugs at higher rates. And AI services themselves, the chatbots and coding assistants, add whole new kinds of demand this infrastructure was never built for.

```mermaid
flowchart LR
    A["AI crawlers, ~52% of traffic"] --> D["AWS, Cloudflare, GitHub"]
    B["AI-generated code, 1.7x bugs"] --> D
    C["New AI services demand"] --> D
    D -->|"US-EAST-1 outage"| E["Vercel"]
    E --> F["Thousands of sites and apps"]
```

## What needs to change
I don't think AI is bad for the web by nature. The current direction can't last, though.
On bots, the industry needs enforceable standards for AI crawling. Robots.txt is a suggestion, and most AI crawlers ignore it anyway. Publishers are stuck in an arms race of WAFs, rate limiters and CDN rules just to stay online. That's a tax on running a website that didn't exist two years ago.
On code quality, stopping AI coding tools isn't the answer. Stop treating them as if they need no oversight. The Amazon incident is a warning: let an AI tool change production without proper review and you're asking for trouble. Companies need automated quality gates, better testing infrastructure, and a culture that gives AI-generated code the same scrutiny as a junior developer's.
On infrastructure, we need to rethink how much of the web sits on three or four companies. Multi-region, multi-provider setups cost more. A 15-hour AWS outage rippling across the internet costs far more.
## Bigger blast radius
AI is making the web worse right now. AI isn't evil or broken. We're deploying it without accounting for the knock-on effects. More bots mean more load on infrastructure that hasn't scaled to match. More AI-generated code means more bugs in production. More centralized services mean a bigger blast radius when something breaks.
I love building with AI. I use AI tools every day. I'm also watching the web get noticeably less reliable, and it's hard not to connect the dots.
The web was always a bit fragile. AI is stress-testing it in ways we weren't ready for.
## References
1. [AI bots are now a significant source of web traffic](https://www.wired.com/story/ai-bots-are-now-a-signifigant-source-of-web-traffic/) , WIRED
2. [The 2026 AI Bot Impact Report: Shared Hosting Risks & Solutions](https://skynethosting.net/blog/ai-bot-impact-report-in-shared-hosting/), Skynet Hosting
3. [AI crawlers destroying websites in hunger for content](https://www.theregister.com/2025/08/29/ai_web_crawlers_are_destroying/), The Register
4. [How crawlers impact the operations of the Wikimedia projects](https://metadrop.net/en/articles/impact-bot-traffic-websites-and-how-mitigate-it), Metadrop
5. [Are bugs and incidents inevitable with AI coding agents?](https://stackoverflow.blog/2026/01/28/are-bugs-and-incidents-inevitable-with-ai-coding-agents/), Stack Overflow
6. [The inevitable rise of poor code quality in AI-accelerated codebases](https://www.sonarsource.com/blog/the-inevitable-rise-of-poor-code-quality-in-ai-accelerated-codebases), Sonar
7. [An AI agent destroyed this coder's entire database](https://fortune.com/2026/03/18/ai-coding-risks-amazon-agents-enterprise/), Fortune
8. [GitHub had 37 incidents in February 2026](https://x.com/aakashgupta/status/2029067638966763692), Aakash Gupta
9. [GitHub seems to be struggling with three nines availability](https://www.theregister.com/2026/02/10/github_outages/), The Register
10. [The 2025 AWS and Cloudflare Outages Explained](https://www.softwareseni.com/the-2025-aws-and-cloudflare-outages-explained/), SoftwareSeni
11. [Cloudflare outage on November 18, 2025](https://blog.cloudflare.com/18-november-2025-outage/), Cloudflare
12. [Update regarding Vercel service disruption on October 20, 2025](https://vercel.com/blog/update-regarding-vercel-service-disruption-on-october-20-2025), Vercel
13. [The Internet Will Keep Breaking in 2026 and AI Is Part of the Reason](https://www.unite.ai/the-internet-will-keep-breaking-in-2026-and-ai-is-part-of-the-reason/), [Unite.AI](http://Unite.AI)
14. [2025 was the year the internet broke: Studies show incidents are increasing](https://www.coderabbit.ai/blog/why-2025-was-the-year-the-internet-kept-breaking-studies-show-increased-incidents-due-to-ai), CodeRabbit
