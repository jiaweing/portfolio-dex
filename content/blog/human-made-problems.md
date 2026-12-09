---
title: "Human made problems"
date: "2025-09-18"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Psychology"]
tagColors: {"Psychology":"pink"}
postTags: []
---

We live in an era where humans solve human-made problems. Most of the challenges eating our attention, our budgets, and our ingenuity are the results of our own choices, scaled up by time and technology, not forces of nature.
I'm not complaining. I just think it's worth noticing.
## The loop we are living in
Climate change is the clearest example. We burn fossil fuels to power industry, transport, and daily life. The emissions warm the planet. Then we pour money into carbon capture, renewable energy, and adaptation, all to undo or survive what we started. NASA and the Royal Society both confirm that human activity is the main driver of the warming we're now racing to reverse.
The pattern goes way past climate. Social media was built to connect people. It did. It also fuelled anxiety, misinformation, and digital addiction. NHS data shows a 47% rise in teen mental health admissions linked to screen time and online pressure. So now we build screen time limits, content moderation systems, and digital wellness apps to fix the problem the last fix created.
You see the same cycle everywhere:
- **Plastics** were a marvel of convenience. Now microplastics contaminate oceans, soil, and bloodstreams.
- **Industrial agriculture** feeds billions but degrades the soil and water systems it depends on.
- **Urban sprawl** gave people space, then created car dependency, pollution, and isolation.
- **Antibiotics** saved countless lives, then overuse bred resistant superbugs.
- **Software and technical debt** accumulates when teams ship fast and patch later, building layers of shortcuts that slow everything down and demand their own fixes.
A 2020 study covered by *TIME* found that human-made materials now outweigh all living biomass on Earth. The physical mass of the stuff we've made has tipped the balance against the natural world that keeps us alive.
## Technical debt: the loop in code
Software engineering shows this loop more clearly than anything. Technical debt is what developers call the cost of picking a quick fix now over a better approach that takes longer. In the moment it's a rational call, usually made under real pressure, and it has real consequences later.
A startup ships a feature with hardcoded values to hit a deadline. A team copies and pastes logic instead of building a shared module. A database schema gets stretched past its original purpose because migrating feels too expensive. Each shortcut works today. Each one adds friction tomorrow.
You end up with a codebase where fixing one thing risks breaking three others, where onboarding new engineers takes months instead of weeks, and where the team spends more time maintaining old decisions than building anything new. Google's engineering research estimates that technical debt can eat up 20 to 40% of a team's capacity if nobody deals with it.
Same pattern as everything else. The technology was built to solve a problem. The way it was built became a new problem. Now a big chunk of engineering effort goes into fixing what building the technology created.
What I like about technical debt is how openly the industry admits the loop. Developers coined the term. They track it, measure it, and negotiate with product managers over when to pay it down. Most other fields are nowhere near that honest about the debt their solutions pile up.

```mermaid
flowchart LR
  P[Problem] --> F["Quick fix"]
  F --> W[Works today]
  W --> D["Side effects pile up"]
  D --> P2[New problem]
  P2 --> F
```

## Why this keeps happening
There's a structural reason. When we solve a problem, we optimise for the immediate need and don't fully account for what happens downstream. People on ResearchGate call this the "paradox of solving problems": fixing one issue can create new ones or make existing ones worse.
That's not stupidity. It's what happens when you act inside complex systems where cause and effect are separated by time, scale, and geography. The engineer who designed leaded gasoline was solving a real engine-knocking problem. The consequences took decades to show up.
The World Economic Forum recently called a version of this a "humanity deficit": a growing gap between how fast we innovate and how willing we are to ask who the innovation actually serves. We build first. We reflect later, if at all.
## What makes this era different
Humans have always made problems for themselves. Agriculture led to famine-scale crop failures. Empires built roads that also carried plagues. What's different now is **scale** and **speed**.
One boardroom decision can change atmospheric chemistry for centuries. One product launched in Silicon Valley can reshape how billions of people behave within months. The feedback loops are tighter, the stakes are higher, and there's a lot of room for unintended consequences.
We also have something earlier generations didn't: **awareness in real time**. We can measure the CO₂ in the atmosphere, track plastic in the ocean, and quantify what our devices do to mental health while it's happening. We know what we're doing, often while we're still doing it.
That's an odd kind of responsibility. For most of our problems, ignorance isn't a credible excuse anymore.
## The uncomfortable question
If most of our problems are self-made, are they easier or harder to solve?
There's some reason for optimism. If we built it, we can un-build it, or at least redesign it. We're not fighting earthquakes or asteroids. We're fighting the results of our own decisions, so we have agency.
But self-made problems are tangled up in incentives, habits, and systems people depend on. You can't just switch off fossil fuels without an alternative. You can't delete social media without dealing with the communication infrastructure billions of people rely on. The problem and the benefit are often the same thing seen from different angles.
Some thinkers argue these aren't "problems" in the usual sense at all, but **paradoxes**. As Rich Watkins writes, you don't solve a paradox. You dissolve it, by seeing it clearly and working with its contradictions instead of looking for a tidy fix.
## Living honestly with the loop
None of this means we should stop building. The loop of creation and consequence is a big part of how progress happens. We could just be more honest about it.
A few things I try to keep in mind:
- **Acknowledge the pattern.** Every solution has a cost. Asking "what problem might this create?" is due diligence, not pessimism.
- **Slow down where the stakes are high.** Speed isn't always a virtue. Some decisions deserve more time than a product cycle allows.
- **Design for reversibility.** Where possible, prefer solutions that can be unwound if they go wrong, over those that lock us in.
- **Value maintenance over novelty.** Fixing what we have broken is less glamorous than inventing something new, but often more important.
We're a species powerful enough to reshape its own world, so of course we spend our time fixing our own messes. The question is whether we can learn to reshape it a bit more carefully.
## References
1. NASA, "Evidence: Climate Change", [https://science.nasa.gov/climate-change/evidence/](https://science.nasa.gov/climate-change/evidence/)
2. Royal Society, "Climate change: evidence and causes", [https://royalsociety.org/news-resources/projects/climate-change-evidence-causes/basics-of-climate-change/](https://royalsociety.org/news-resources/projects/climate-change-evidence-causes/basics-of-climate-change/)
3. United Nations, "Causes and Effects of Climate Change", [https://www.un.org/en/climatechange/science/causes-effects-climate-change](https://www.un.org/en/climatechange/science/causes-effects-climate-change)
4. Ciara Nugent, "2020 Marks the Point When Human-Made Materials Outweigh All Living Things on Earth", *TIME*, 2020, [https://time.com/5919294/human-materials-biomass-2020/](https://time.com/5919294/human-materials-biomass-2020/)
5. TechFive, "How Technology Changed Our Lives Negatively: The Downsides of Tech", [https://techfive.co.uk/how-technology-changed-our-lives-negatively-the-downsides-of-tech/](https://techfive.co.uk/how-technology-changed-our-lives-negatively-the-downsides-of-tech/)
6. ResearchGate, "The paradox of solving problems", [https://www.researchgate.net/post/The_paradox_of_solving_problems](https://www.researchgate.net/post/The_paradox_of_solving_problems)
7. World Economic Forum, "Why technological innovation is causing a humanity deficit", [https://www.weforum.org/stories/2025/08/obsession-innovation-humanity-deficit/](https://www.weforum.org/stories/2025/08/obsession-innovation-humanity-deficit/)
8. Rich Watkins, "What if you are not faced with a 'problem' but a 'paradox'?", LinkedIn, [https://www.linkedin.com/pulse/what-you-faced-problem-paradox-rich-watkins-nbuwe](https://www.linkedin.com/pulse/what-you-faced-problem-paradox-rich-watkins-nbuwe)
