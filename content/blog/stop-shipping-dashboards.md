---
title: "Stop shipping dashboards"
date: "2026-04-19"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: ["Agents","Productivity"]
---

You know the pattern. A product manager asks, "How do we get visibility into X?" Someone on the team says, "Let's build a dashboard." Two sprints later there's a nice internal dashboard with charts, filters and a date picker. The team demos it. Stakeholders nod. Everyone checks it once, maybe twice.
Then nobody opens it again.
## The dashboard graveyard
This happens a lot. According to Gartner, only about 20% of employees actively use BI tools, so most dashboards built inside companies go effectively unused. The data is usually fine and the design is usually fine. The problem is that dashboards depend on a habit most people don't have: checking.
Dashboards are pull-based. You have to remember they exist, open them, and work out what you're looking at. That's a lot of friction for someone with a full calendar and a Slack backlog. Unless there's a crisis, nobody pulls.
Meanwhile the problems the dashboard was meant to catch, like a spike in error rates, a drop in conversion or a missed SLA, keep getting worse while it sits in a forgotten browser tab.
## Nobody wants data access
When someone asks for a dashboard, they rarely want raw data. They want one of two things, confidence that things are going well, or an early warning when they're not.
Those are people problems. A dashboard can chart deployment frequency, but it can't tell you whether to worry about what it shows. It can't tap you on the shoulder and say, "This metric just crossed a threshold you care about."
That's a job for an alert, a digest or an agent.
## Push beats pull
For most teams the better pattern is push. Don't expect people to check a dashboard. Send them the information when it matters.
This can be simple. A daily Slack digest of a few metrics. An alert when a number crosses a threshold. A weekly email on what changed. All of these work because they show up where people already are: the inbox, the chat app, the workflow.
Most teams don't need continuous monitoring. They need to hear about exceptions. Tell me when something is wrong. Don't make me go looking.
## Agents make it easier
Now that AI agents are practical, this gets even better. An agent can watch a data source all the time, spot anomalies without pre-set thresholds, summarise what changed in plain language, and drop that summary wherever the team already works.
You stop building a static view and hoping someone checks it. You build an agent that watches the data and tells you what matters. The agent becomes the interface.
CIO's reporting points the same way: agentic AI workflows are moving companies from static visual displays to real-time, conversational, proactive insights. Dashboards won't disappear, but they're no longer the default answer.
## When dashboards make sense
Dashboards aren't useless, only overused as a default.
Some situations really do need one. Trading floors, operations rooms and live incident response need a persistent, always-visible view of real-time data. If your team makes decisions every few minutes off shifting numbers, a dashboard is exactly right.
Same for exploratory analysis. When you're digging into a dataset to understand a trend or test a hypothesis, a good dashboard with filters and drill-downs earns its keep. That's deliberate, focused use, not "check it when you remember".
The test is simple. If someone would keep this dashboard open for hours at a time, build it. If the best case is someone glancing at it once a week, send an alert instead.
## Build the right tool
I use dashboards myself, but they're backed by agents that surface what matters. The dashboard is for when I want to explore. The agent is for when I need to know.
Building the wrong tool well is still building the wrong tool. A beautiful dashboard nobody checks is wasted engineering. A rough Slack alert that catches a problem early is worth more than a pixel-perfect chart.
Next time someone asks for visibility, skip the dashboard reflex. Ask what decision they need to make, how fast they need the information, and where they'll see it. Usually the answer is a well-placed nudge.
## References
1. Gartner, "Magic Quadrant for Analytics and Business Intelligence Platforms," available at [https://www.gartner.com/en/documents/5519595](https://www.gartner.com/en/documents/5519595)
2. Anton Sergeev, "Why 80% of dashboards go unused," LinkedIn, [https://www.linkedin.com/posts/thesanton_80-of-dashboards-go-unused-heres-why-activity-7328071522957348864-3hS5](https://www.linkedin.com/posts/thesanton_80-of-dashboards-go-unused-heres-why-activity-7328071522957348864-3hS5)
3. "Why AI Agents Are Replacing Dashboards as the Enterprise Decision Layer," ITTech Pulse, [https://ittech-pulse.com/our-tech-insights/why-ai-agents-are-replacing-dashboards-as-the-enterprise-decision-layer/](https://ittech-pulse.com/our-tech-insights/why-ai-agents-are-replacing-dashboards-as-the-enterprise-decision-layer/)
4. "The end of dashboards? GenAI and agentic workflows transform business intelligence," CIO, [https://www.cio.com/article/4046967/the-end-of-dashboards-genai-and-agentic-workflows-transform-business-intelligence.html](https://www.cio.com/article/4046967/the-end-of-dashboards-genai-and-agentic-workflows-transform-business-intelligence.html)
5. "Alerts and Dashboards," Pragmatic SRE, [https://www.pragmaticsre.com/psre-guide/3-operational-excellence/alerts-dashboards](https://www.pragmaticsre.com/psre-guide/3-operational-excellence/alerts-dashboards)
6. "How to Use Dashboards and Alerts for Data Monitoring," Loggly, [https://www.loggly.com/blog/how-to-use-dashboards-and-alerts-for-data-monitoring/](https://www.loggly.com/blog/how-to-use-dashboards-and-alerts-for-data-monitoring/)
