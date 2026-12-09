---
title: "We peaked at the demo"
date: "2026-04-21"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: ["Agents","LLMs","Startups","Fundraising","VCs","Hype","Economics"]
---

The best version of every AI product is the demo. Launch day. The keynote clip. The founder on stage walking through a flawless run while the audience holds its breath. Everything after that is a slow, quiet fight with edge cases, latency, cost and reality.
We have built a whole industry around first impressions.
## The gap between "wow" and "works"
Deloitte's 2026 State of AI in the Enterprise report says 75% of companies plan to invest in agentic AI. Only 11% have agents running in production. That's a chasm, and billions of dollars are falling into it.
Gartner goes further. It predicts over 40% of agentic AI projects will be canceled by the end of 2027, because of escalating costs, unclear business value or weak risk controls. Gartner analyst Anushree Verma put it plainly: "Most agentic AI projects right now are early stage experiments or proof of concepts that are mostly driven by hype and are often misapplied."
The pattern repeats. Great demo. Public launch. Complaints about reliability. Claims quietly walked back. Then the next demo.
## Why demos lie (without technically lying)
Large language models are probabilistic. They don't execute instructions like normal software. They sample from distributions, so the same prompt can give a different answer every time. Demos exploit this by picking the best runs.
A prompt that nails ten hand-tested inputs can fail on 8% of real user inputs in ways nobody saw coming. One AI engineer, looking back on a year of building production LLM systems, described teams with 95%+ accuracy on evaluation datasets getting hit with 30-40% failure rates once real users showed up. The test cases were too narrow. Real users ask things your QA team never imagined.
Demos show the best case. Production shows the full distribution, and the full distribution is always uglier than the highlight reel.
## Demo-driven development
This goes past misleading presentations. It's become how products get built. Teams optimise for the keynote moment, not the daily use case.
The cycle goes like this. The demo sets expectations. Leadership gets excited. Money flows to features that look good on stage instead of infrastructure that holds up at scale. When the product disappoints in production, nobody fixes the foundation. They build the next demo.
"Demo-driven development" is older than AI, but AI put it on steroids. When your product sits on a system that can produce impressive output on demand but can't promise consistency, the pull to optimise for the showcase is almost impossible to resist.
## The startup version
Startups have their own loop. Raise on a demo. Struggle to ship. Find out the gap between prototype and production is wider than anyone budgeted for. Run low on runway. Raise again on the next demo. Repeat until acqui-hire.

```mermaid
flowchart LR
  A["Raise on a demo"] --> B["Struggle to ship"]
  B --> C["Prototype-to-production gap"]
  C --> D["Runway runs low"]
  D --> E["Next demo"]
  E --> A
  D -.-> F["Acqui-hire"]
```

The money makes it worse. In 2025, AI startups pulled in over \$200 billion in venture capital, and mega-rounds of \$100 million or more made up 79% of all AI funding. Capital is going to fewer, bigger bets, and the pressure to justify them with flashy demos is huge. CB Insights data shows investment getting more top-heavy: more money into fewer companies while deal activity dips.
Capital raised isn't value created. The best-funded demo is still a demo until it survives real users, real data and real edge cases.
## Agentwashing
The demo is also the main vehicle for agentwashing. That's when a company calls a tool "agentic" when it's really conventional automation with a chatbot bolted on, or when it oversells how autonomous, reliable or useful its agents are.
The SEC has already started looking at AI-washing in public company disclosures. Debevoise noted that loose use of words like "agentic" may mislead clients, regulators or investors about what the systems can do. IDC's Heather Hershey said many "agentic AI" products she reviewed in the past year turned out to be LLM wrappers on conventional machine learning, with no actual agent in the "agentic AI."
The demo makes this possible. A two-minute video of an agent running a complex workflow perfectly tells you nothing about the 500th run, or the 5,000th, when the inputs are messy and the context is unclear.
## What demo-last would look like
What if we built AI products demo-last? Ship boring reliability first. Show the impressive stuff after.
That means starting with the unglamorous work: clean data pipelines, clear ownership of what the AI decides, fallbacks for when things break, and honest evaluation against the full spread of real-world inputs, not the curated set that makes the model look good.
It means measuring production metrics, not applause. Uptime over wow factor. Consistency over peak performance. The companies in Gartner's surviving 60% won't be the ones that moved fastest. They'll be the ones that moved with discipline.
Some products do live up to their demos. Not all AI is vaporware. The ratio is off. The incentive to demo big far outweighs the incentive to deploy reliably, and that imbalance is burning capital, trust and credibility at a rate that can't last.
## The reckoning is the product
Every technology goes through some version of this. The internet had its dot-com demos. Crypto had its white papers. AI has its keynote clips.
The correction always comes. The technology isn't fake, but the gap between what's shown and what's shipped eventually gets too expensive to ignore. The interesting AI companies of the next few years won't have the best demos. They'll be the ones that made the boring middle work, the stretch between the demo and the daily use case.
## References
1. Deloitte, "The State of AI in the Enterprise, 2026" ([deloitte.com](http://deloitte.com))
2. Gartner, "Gartner Predicts Over 40% of Agentic AI Projects Will Be Canceled by End of 2027," June 2025 ([gartner.com](http://gartner.com))
3. Kaushik Rajan, "Only 11% of AI Agents Make It to Production," Data Science Collective, February 2026 ([medium.com](http://medium.com))
4. CB Insights, "State of AI 2025 Report" ([cbinsights.com](http://cbinsights.com))
5. Debevoise & Plimpton, "Agent Washing: Disclosure Risks in the Emerging Market for AI Agents," March 2026 ([debevoisedatablog.com](http://debevoisedatablog.com))
6. PROS, "Agent-Washing: How to Spot Hype and Separate Buzzwords from Real Agentic AI" ([pros.com](http://pros.com))
7. Thoughtworks, "The Dangers of AI Agentwashing" ([thoughtworks.com](http://thoughtworks.com))
8. Sumit Bhattacharyya, "The Last Mile of LLMs: Why Most AI Applications Fail After the Demo," December 2025 ([medium.com](http://medium.com))
9. Hypersense Software, "Why 88% of AI Agents Never Make It to Production," January 2026 ([hypersense-software.com](http://hypersense-software.com))
