---
title: "The 10x engineer was always a myth"
date: "2026-03-31"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

The tech industry has held onto one story for decades: somewhere out there is a programmer so gifted and so productive that they do the work of ten normal engineers. The "10x engineer." A hero figure from hiring lore, startup mythology, and venture capitalists' Twitter threads.
AI has made that story hard to keep telling. AI didn't replace anyone. It squeezed the gap between the best and the rest. And instead of welcoming that, a lot of the industry is mourning a story that was mostly survivorship bias.
## Where the number came from
The "10x" idea goes back to a 1968 study by Sackman, Erikson, and Grant, published in *Communications of the ACM*. They measured professional programmers averaging seven years' experience and found huge variation: 20:1 in initial coding time, 25:1 in debugging time, 5:1 in program size, and roughly 10:1 in execution speed.
Those numbers sound dramatic. They were also badly flawed.
The study lumped together programmers using high-level and low-level languages, which inflates the gap. Steve McConnell, in his analysis for *Making Software*, found that a roughly 10-fold difference remained even after correcting for that, but context matters a lot. The study compared the *best and worst* performers, not the best and the average. Fred Brooks popularised the finding in *The Mythical Man-Month* in 1975, and the number stuck.
Later studies by Curtis, Mills, DeMarco and Lister, and others confirmed that productivity varies a lot between programmers. The jump from "productivity varies widely" to "some people are 10x better by nature" is where the myth took over.
## What 10x was
Look at the engineers who got the "10x" label and a pattern shows up. Their output almost always came from things that had little to do with typing speed or algorithmic brilliance:
- **Better tooling.** They knew their editor, debugger, and build system inside out. They automated what others did by hand.
- **Clearer requirements.** They had the seniority or relationships to get unambiguous specs. The confusion that slowed everyone else didn't block them.
- **Domain knowledge.** They'd been in the codebase for years. What looked like genius was often knowing where the bodies were buried.
- **Problem selection.** Many "10x engineers" were working on higher-value problems. They weren't writing better for-loops; they were picking which for-loops mattered.
Research at the Carnegie Mellon Software Engineering Institute went straight at the idea of inherent individual superiority. It found that what looks like a big talent gap often reflects differences in environment, tooling, and task assignment rather than raw ability.
The 10x engineer was usually a product of circumstance, not chromosomes.
## AI compressed the gap
Then AI coding tools showed up and did something the industry wasn't ready for. They gave everyone the advantages that used to belong to a few.
A median engineer with a modern AI assistant now gets pattern recognition across millions of codebases, automatic boilerplate, real-time bug detection, and documentation on demand. The things that used to separate senior from junior (deep API familiarity, knowing the edge cases, writing standard patterns fast) are available to anyone with a subscription.
Stack Overflow's 2025 Developer Survey says 65% of developers use AI coding tools at least weekly. The gap hasn't vanished, but it's a lot narrower.
Whether this makes developers faster is messier than the marketing says. A landmark randomized controlled trial by METR found experienced open-source developers were 19% *slower* with AI tools, while believing they were 24% faster. They felt more productive and measured less productive. The time saved on generating code went into prompting, reviewing, and refactoring output that didn't quite fit.
That doesn't make AI tools useless. The advantage is access, not raw speed. AI raises the floor, giving less experienced developers abilities that used to take years to build up.
## Why we're mourning instead of celebrating
If AI is spreading coding ability around, that should be good news. More people can build more things. The barrier is lower. The talent pool is wider.
Much of the industry has reacted with anxiety instead. A few reasons.
First, identity. For many engineers, "10x" was something to aim for. It gave the profession a hero, and a reason to believe raw technical skill was uniquely valuable. Watching AI shrink that advantage feels like losing status.
Second, money. A Harvard study tracking 62 million workers found companies adopting generative AI cut junior developer hiring by 9 to 10 percent within six quarters. Senior roles stayed flat. The industry is pulling out the bottom rung of the ladder, and the tools that were supposed to lift everyone are being used to justify hiring fewer people.
Third, the awkward realisation that a lot of what passed for individual brilliance was better setup. Better tools, better context, better problems. Give everyone better tools and the variance that made some engineers look exceptional shrinks.
## The new differentiator
If raw coding speed no longer separates engineers, what does?
**Taste.** Knowing what to build and what *not* to build. AI will generate code for any feature you describe. It can't tell you which features matter. Spotting the highest-value move in a problem is becoming the scarcest skill in engineering.
**System design.** How components fit together at scale, how to trade off consistency and availability, how to design for years of maintenance rather than weeks of velocity. AI can help build a design. The architecture calls still need deep experience.
**Problem selection.** The 10x advantage was never in the code. It was in knowing which code mattered. That's even more true now. When implementation is cheap, finding the right problem is the bottleneck.
**Orchestration.** The most effective engineers in 2026 aren't the fastest typists. They move between AI tools, judge output quality, hold context across complex systems, and ship complete products. It's a different skill set, closer to directing than performing.
## What a "10x" looks like now
The variance between engineers is still there. It moved.
The best engineers today don't stand out because they can write a sorting algorithm from memory or debug a memory leak by reading assembly. They stand out on judgment. They pick the right abstraction, say no to the wrong feature, and design systems simple enough to survive reality.
Deep expertise still matters, just in a different way. An engineer who really understands distributed systems will make better architecture decisions than one leaning on AI suggestions without knowing the tradeoffs. The knowledge isn't worthless. It went from an execution advantage to a judgment advantage.
The honest version of the "10x" story was always this: some engineers work on problems worth ten times more than what others work on. That was true before AI and it's true now. AI stripped away the implementation-speed advantage that used to hide it.
## The hero narrative was always the wrong story
The industry's obsession with the lone genius, the 10x engineer who saves the startup single-handed, was always a convenient fiction. It justified paying some engineers far more than others. It justified cultures built on individual heroics instead of team systems. It justified the VC line "only hire 10x developers" without anyone defining what that meant.
The less exciting story, the one that was always true, is that great software comes from teams with clear communication, well-defined problems, good tooling, and room to make mistakes. The "10x" effect was nearly always a team effect credited to one person.
AI didn't kill the 10x engineer. It showed the 10x engineer was a story we told ourselves to explain productivity gaps that came from systems more than talent. Drop the hero narrative and build engineering cultures that work.
## References
1. H. Sackman, W.J. Erikson, and E.E. Grant, "Exploratory Experimental Studies Comparing Online and Offline Programming Performance," *Communications of the ACM*, January 1968. [https://dl.acm.org/doi/10.1145/362851.362858](https://dl.acm.org/doi/10.1145/362851.362858)
2. Steve McConnell, "Productivity Variations Among Software Developers and Teams: The Origin of 10x," Construx. [https://www.construx.com/blog/productivity-variations-among-software-developers-and-teams-the-origin-of-10x/](https://www.construx.com/blog/productivity-variations-among-software-developers-and-teams-the-origin-of-10x/)
3. Frederick Brooks, *The Mythical Man-Month: Essays on Software Engineering*, Addison-Wesley, 1975.
4. Bill Nichols, "Programmer Moneyball: Challenging the Myth of Individual Programmer Productivity," Carnegie Mellon Software Engineering Institute. [https://www.sei.cmu.edu/blog/programmer-moneyball-challenging-the-myth-of-individual-programmer-productivity/](https://www.sei.cmu.edu/blog/programmer-moneyball-challenging-the-myth-of-individual-programmer-productivity/)
5. Stack Overflow 2025 Developer Survey, AI section. [https://survey.stackoverflow.co/2025/ai/](https://survey.stackoverflow.co/2025/ai/)
6. Joel Becker, Nate Rush, Elizabeth Barnes, and David Rein, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity," METR, July 2025. [https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
7. "AI coding is now everywhere. But not everyone is convinced," *MIT Technology Review*, December 2025. [https://www.technologyreview.com/2025/12/15/1128352/rise-of-ai-coding-developers-2026/](https://www.technologyreview.com/2025/12/15/1128352/rise-of-ai-coding-developers-2026/)
8. Justin Etheredge, "The 10x Programmer Myth," Simple Thread, 2021. [https://www.simplethread.com/the-10x-programmer-myth/](https://www.simplethread.com/the-10x-programmer-myth/)
9. Justin Searls, "The Looming Demise of the 10x Developer," Test Double. [https://testdouble.com/insights/the-looming-demise-of-the-10x-developer](https://testdouble.com/insights/the-looming-demise-of-the-10x-developer)
