---
title: "The 10x engineer was a mass hallucination"
date: "2026-03-17"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

The 10x engineer is one of software's longest-running myths. For decades it decided how companies hired, how teams were built, and how individual developers judged their own worth. The evidence under it was always thin, and AI is now making that obvious.
The original claim was never about what people think it was. What separates great engineers from average ones has nothing to do with typing speed, lines of code, or late-night heroics. It comes down to clarity.
## Where the number came from
The "10x" idea goes back to a 1968 study by Sackman, Erikson, and Grant at the System Development Corporation. They measured twelve programmers on two tasks: an algebra problem and a maze-solving exercise. The spread was big. Roughly 10:1 in coding time and over 25:1 in debugging time between the best and worst performers.
Taken at face value, it falls apart fast. The study was tiny. It mixed programmers using high-level and low-level languages. The tasks were maths puzzles, not real software work. And it measured *time spent*, not output, impact, or quality. Sackman and his colleagues called it "exploratory" themselves. They never meant it to become an industry law.
The number stuck anyway. Fred Brooks cited it in *The Mythical Man-Month* in 1975, writing that "the \$20,000/year programmer may well be 10 times as productive as the \$10,000/year one." He used it to argue for small, elite "surgical teams" built around one brilliant programmer supported by nine other roles. That's where the lone genius developer comes from.
In 2019, Bill Nichols at the Software Engineering Institute published a formal rebuttal in *IEEE Software* titled "The End to the Myth of Individual Programmer Productivity." He found the original claims were "misleading and miss numerous important effects," and that extreme productivity gaps were statistical aberrations driven by task variability, not inherent ability. Larger studies couldn't replicate the original ratios. The same person could look "10x" on one problem and average on the next.

```mermaid
timeline
    1968 : Sackman, Erikson and Grant study 12 programmers
    1975 : Brooks cites 10x in The Mythical Man-Month
    2019 : Nichols publishes rebuttal in IEEE Software
    2025 : METR finds AI users 19% slower
```

## What we observed
So if the 10x engineer never showed up in the data, what were companies seeing when they spotted a standout?
Gergely Orosz at *The Pragmatic Engineer* has a useful breakdown. The "10x" person was often someone hoarding context in a high-turnover team, which made them indispensable by default. Or someone who wrote fast, unmaintainable code that made work for everyone else. Or someone with good business sense who grabbed the most visible projects. Or someone good at taking credit for team work.
None of that is engineering excellence. It's what broken systems produce.
The people who really moved things had something else in common. They understood the problem before touching the keyboard. They could break vague requirements into clear, testable pieces. They knew what *not* to build. They had architectural taste. They could see the whole system and make calls that still made sense six months later.
Speed had nothing to do with it. Clear thinking did.
## AI as a mirror
AI coding tools make this impossible to ignore. Cursor, Copilot, and Claude generate code at superhuman speed. They've handed everyone the one thing that looked like "10x" from the outside: raw output.
If typing speed were ever the bottleneck, AI would have fixed software engineering by now. The evidence says it hasn't.
A 2025 randomized controlled trial by METR studied 16 experienced open-source developers doing 246 real tasks in repositories they maintained. Developers using AI tools (mostly Cursor Pro with Claude 3.5/3.7 Sonnet) took **19% longer** than those working without AI. They had predicted AI would save them 24% of their time. Even after the slowdown, they still believed AI had helped.
That gap between feeling and fact says a lot. CIO magazine called it "the illusion of velocity": code shows up on screen at superhuman speed and the blank page problem disappears. But the engineer goes from writing to reviewing, and that's where the time goes. For experienced developers on complex, familiar codebases with high standards, reviewing, fixing, and integrating AI code cost more than the generation saved.
Bain & Company saw the same thing at scale. Teams using AI assistants got 10% to 15% productivity boosts, but the time saved rarely went into higher-value work, so even those small gains didn't turn into positive returns.
AI isn't useless for coding. It amplifies whatever you bring. Bring clarity, good problem breakdown, and solid architectural judgment, and it speeds you up. Bring vague requirements and fuzzy thinking, and it produces plausible-looking code that makes more work downstream.
## 10x clarity over 10x code
The real multiplier was never the person who wrote the most code. It was the person who asked the right question before anyone started writing.
In practice it looks like this:
- The engineer who spends two hours understanding a problem and writes fifty clean lines, versus the one who starts coding straight away and produces five hundred lines that mostly work
- The architect who says "we don't need this microservice" and saves the team three months of complexity
- The tech lead who writes a one-page design doc that prevents three rounds of refactoring
- The developer who reads the error message carefully instead of asking an AI for ten possible fixes
All of these are clarity, and they compound. A clear problem statement gives you a clean architecture, which gives you maintainable code, fewer bugs, and faster iteration. The multiplier isn't 10x on any single task. It's good thinking applied over and over.
AI widens this gap. When everyone has the same code generators, the difference is the quality of the instructions. Someone who can write a precise, well-scoped prompt, or better, who knows exactly what to build before prompting anything, will get far better results than someone who types "make it work" and hopes.
## What this means for hiring and teams
If the myth shaped how we hired, dropping it should change hiring too.
Companies that screened for speed and confidence, the classic "10x" signals, were often picking the wrong traits. Timed coding challenges favour people who memorised patterns over people who think deeply. Whiteboard interviews reward performing under pressure, not the careful analysis that produces good systems.
The better signals are harder to measure but predict more. How does someone break down a problem they've never seen? Can they say what they *wouldn't* build? Do they ask clarifying questions or start coding straight away? In code review, do they catch architectural problems or only style nits?
That's clarity again. And as AI takes over more of the mechanical work, those are the skills that count.
## The myth served a purpose
So why did the myth last so long on such weak evidence?
Partly because the industry needed heroes. Early on, programming was poorly understood, and people who could make computers do useful things looked like wizards. The myth gave companies an easy hiring rule: find the wizard, pay them well, leave them alone.
Partly because variance in software engineering is real, just not the way the myth says. Engineers do produce wildly different *value*. That value comes from judgment, experience, and clear thinking, not some innate coding ability you can measure in a lab.
And partly because it was flattering. Every programmer wanted to be the 10x one. It turned a team craft into an individual sport, which felt good while making teams worse.
AI didn't kill the 10x engineer. It showed the emperor had no clothes. The bottleneck was never keystrokes. It was always thinking.
## References
1. Sackman, H., Erikson, W. J., & Grant, E. E. (1968). "Exploratory Experimental Studies Comparing Online and Offline Programming Performance." *Communications of the ACM*, 11(1), 3-11. [https://dl.acm.org/doi/10.1145/362851.362858](https://dl.acm.org/doi/10.1145/362851.362858)
2. Nichols, W. (2019). "The End to the Myth of Individual Programmer Productivity." *IEEE Software*, 36(5), 71-75. [https://doi.org/10.1109/MS.2019.2908576](https://doi.org/10.1109/MS.2019.2908576)
3. Brooks, F. P. (1975). *The Mythical Man-Month: Essays on Software Engineering*. Addison-Wesley.
4. Orosz, G. (2024). "The '10x Engineer:' 50 Years Ago and Now." *The Pragmatic Engineer*. [https://blog.pragmaticengineer.com/the-10x-engineer-evolution/](https://blog.pragmaticengineer.com/the-10x-engineer-evolution/)
5. Becker, J., Rush, N., Barnes, E., & Rein, D. (2025). "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity." *METR*. [https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
6. Bain & Company. (2025). "From Pilots to Payoff: Generative AI in Software Development." [https://www.bain.com/insights/from-pilots-to-payoff-generative-ai-in-software-development-technology-report-2025/](https://www.bain.com/insights/from-pilots-to-payoff-generative-ai-in-software-development-technology-report-2025/)
7. Shrikanth, N. C. et al. (2021). Referenced in "The End to the Myth of Individual Programmer Productivity." *ResearchGate*. [https://www.researchgate.net/publication/335535826](https://www.researchgate.net/publication/335535826)
