---
title: "Cognitive debt is the new tech debt"
date: "2026-04-19"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: ["Agents","LLMs","ChatGPT","Microsoft","Memory","Attention","Productivity","Learning","Philosophy","Mindset"]
---

You know how tech debt works. You take a shortcut, ship fast, and promise yourself you'll clean it up later. The mess compounds. Eventually working around it costs more than doing it right would have.
A newer kind of debt is piling up in the background, and it doesn't live in your codebase. It lives in your head.
Thoughtworks flagged "cognitive debt" as a macro trend in their April 2026 Technology Radar. Their framing is about software teams: AI generates more code than developers can fully understand, so the gap between the system and the team's mental model of it keeps widening. The idea goes well beyond engineering. Every AI tool you adopt, every workflow you automate, every decision you hand to a model adds a line to your cognitive balance sheet.
Nobody's asking whether these tools are useful. They obviously are. What I want to know is whether we're tracking what we give up in exchange.
## What cognitive debt actually looks like
Tech debt has a clear definition: the implied cost of future rework caused by choosing the quick solution now. Cognitive debt is the human version, the hidden cost of adopting tools faster than you can absorb them.
Add a new AI assistant to your workflow and you don't just gain a capability. You also get a learning curve, a question of how much to trust it, new failure modes to watch for, and a context-switching tax every time you jump between tools. Each is small. Together they compound.
A 2025 MIT Media Lab study looked at this closely. Researchers used EEG to monitor brain activity while participants wrote essays with ChatGPT, a search engine, or no tools. Over four months the ChatGPT group consistently showed the lowest brain engagement. They wrote 60% faster, but their relevant cognitive load dropped by 32%. Brain connectivity nearly halved. And 83% of AI users couldn't accurately recall a passage they had just written.
The researchers called this "cognitive debt": reduced mental effort piling up and quietly eroding skills you assumed you still had.
## The GPS problem
We've seen this before with a much older technology: GPS.
A 2020 study in *Scientific Reports* tracked 50 regular drivers and found people with more lifetime GPS use had measurably worse spatial memory when navigating without it. This wasn't only people who were bad at directions to begin with. Strong navigators declined over time too. The hippocampus, the part of the brain that handles spatial mapping, was getting less exercise.
London cab drivers, who spend years memorizing the city's maze of streets, have measurably larger hippocampi. The brain adapts to what you ask of it, and it shrinks when you stop asking.
AI tools are doing to thinking what GPS did to navigation. They don't make us incapable, but they change which mental muscles we use. The convenience is real. So is the dependency. And like GPS, you don't notice the cost until you try to work without the tool and find the skill has quietly decayed.
## Tech debt has a playbook, cognitive debt doesn't
Tech debt has a well-understood fix. You refactor. You deprecate. You rewrite. There are established ways to find it, measure it, and pay it down.
Cognitive debt has none of that.
There's no linter for your thinking. No test suite that catches when your critical evaluation has slipped. No pull request review that flags when you've started accepting AI output without checking it. The debt builds silently, and you only find out when you have to perform without the tool and can't.
Microsoft Research found generative AI tools lower the perceived effort of critical thinking while encouraging over-reliance. Workers move from doing tasks hands-on to overseeing AI, trading deep engagement for the shallower work of checking and editing output. The efficiency gains are measurable. The loss of independent problem-solving is harder to see, but it's there.
## Organizations accumulate it faster than individuals
For an individual, cognitive debt is a personal risk you can manage by paying attention. For an organization, it's a systemic problem that multiplies.
Look at what happens when a company rolls out AI across every function. Meetings about AI tools. Training sessions on AI tools. Evaluation committees for AI tools. Tools to manage your AI tools. Every layer adds cognitive overhead unrelated to the actual work.
Jeff Raikes, former CEO of the Bill & Melinda Gates Foundation, put it bluntly in a recent *Fortune* piece: the race to replace human workers with AI is creating a talent debt companies don't see yet. Optimize for fast output over deep understanding and you get an organization that's efficient at producing but fragile when the tools change, break, or need to be questioned.
It's the GPS problem at company scale. The company navigates brilliantly with its tools. Take them away, or change them, and nobody remembers how the streets connect.
## Cutting load in one place adds it in another
AI tools that cut cognitive load in one place almost always add it somewhere else.
A coding assistant that writes boilerplate saves you mental energy on syntax but adds new work reviewing, testing, and maintaining code you didn't fully write. A meeting summarizer frees you from note-taking, but now you have to judge whether the summary caught what mattered. An AI research tool finds answers faster but leaves you assessing source quality and reconciling conflicting information.
The net effect isn't always negative. Sometimes the trade is worth it. Pretending there's no trade is exactly how debt builds up. As Forbes noted, cognitive debt grows when you don't review and reconcile your AI outputs, and interest accrues when you scale up the volume of unexamined output.
## Auditing your cognitive debt
Tech debt gets code reviews. What's the equivalent here?
Start by asking uncomfortable questions about your own workflow:
**What can't I do without my tools anymore?** Not what's harder without them. What have I actually lost the ability to do? If your GPS died tomorrow, could you get around your own city? If your AI writing assistant went offline, could you produce the same quality of work at any speed?
**Where am I verifying, and where am I trusting?** Every AI output you accept without scrutiny is a small deposit into the debt account. Know where your verification threshold actually sits versus where you think it sits.
**Am I adopting tools faster than I'm absorbing them?** Using a tool well and reaching for it by reflex are different things. The gap between them is cognitive debt.
**What's my "one agent, one job" ratio?** The most sustainable setup gives each AI tool a clearly bounded role. When tools overlap, compete, or leave you unsure which to use when, the overhead grows out of proportion. Clear roles pay the debt down.
## Adopt on purpose
None of this argues against AI tools. That would be like arguing against GPS because it weakens your hippocampus.
The Thoughtworks Radar puts it well: as agentic systems make it easier to create quickly, the old practices that enforce discipline and rigor matter more than ever. So keep adopting tools, but as deliberately as you'd take on tech debt: know the cost, have a plan to manage it, and check now and then whether the balance is sustainable.
The worst cognitive debt is the kind you don't know you're carrying. Tech debt at least shows up in build times and bug counts. Cognitive debt hides until the tool breaks, the model hallucinates at the wrong moment, or you realize you can't do the thinking you outsourced.
We have mature ways to manage technical complexity. Cognitive complexity needs the same rigor, because the debt keeps compounding whether we pay attention or not.
## References
1. [Thoughtworks, "Macro trends in the tech industry, April 2026"](https://www.thoughtworks.com/en-us/insights/blog/technology-strategy/macro-trends-tech-industry-april-2026)
2. [Thoughtworks Technology Radar, Vol. 34, "Codebase cognitive debt"](https://www.thoughtworks.com/radar/techniques/codebase-cognitive-debt)
3. [Kosmyna, N. et al., "Your Brain on ChatGPT: Accumulation of Cognitive Debt when Using an AI Assistant for Essay Writing Task," MIT Media Lab (2025)](https://arxiv.org/abs/2506.08872)
4. [Dahmani, L. & Bohbot, V.D., "Habitual use of GPS negatively impacts spatial memory during self-guided navigation," Scientific Reports (2020)](https://www.nature.com/articles/s41598-020-62877-0)
5. [Lee, M. et al., "The Impact of Generative AI on Critical Thinking," Microsoft Research, CHI '25 (2025)](https://www.microsoft.com/en-us/research/wp-content/uploads/2025/01/lee_2025_ai_critical_thinking_survey.pdf)
6. [Raikes, J., "AI is capturing cognition, and most companies are building a talent debt they don't see yet," Fortune (2026)](https://fortune.com/2026/04/15/ai-literacy-talent-pipeline-entry-level-jobs-jeff-raikes-microsoft-gates-foundation/)
7. [Forbes Tech Council, "Cognitive Debt: The Hidden Cost of Generative AI" (2025)](https://www.forbes.com/councils/forbestechcouncil/2025/11/26/cognitive-debt-the-hidden-cost-of-generative-ai/)
8. [Polytechnique Insights, "Generative AI: the risk of cognitive atrophy" (2026)](https://www.polytechnique-insights.com/en/columns/neuroscience/generative-ai-the-risk-of-cognitive-atrophy/)
