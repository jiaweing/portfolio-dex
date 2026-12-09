---
title: "Tailwind made me design better"
date: "2026-03-20T15:16:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

I started building websites in 2013. Back then it was raw CSS, and design-wise I had no idea what I was doing. For years the answer was Bootstrap, and it worked well enough. Then Tailwind changed how I write styles, and more than that, how I *think* about design.
## From Bootstrap templates to designing
In the Bootstrap era most of us weren't designing anything. We bought premium templates from marketplaces, because making Bootstrap look good was a real skill most developers didn't have. You'd find a theme, customise it enough to feel original, and ship. Design was someone else's job.
The workflow hurt too. Write the HTML, jump to a separate CSS file, invent a class name, write the styles, switch back, repeat. Caching meant you'd sometimes see a stale design after making changes. Months later, good luck finding which CSS rule was responsible for anything. Stylesheets grew bloated and tangled, and nobody wanted to touch them.
## Why Tailwind clicks
Tailwind works differently. You don't push styles into separate files. You write them straight into the class attribute of your HTML or JSX. At first it looks messy. A button with `bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded` seems like a lot. In practice it means the design lives where the component lives.
That counts for more than you'd think. When I want to change how a card looks, I open the component file and everything's there. No hunting through stylesheets, no guessing which class overrides which. Much less to hold in your head.
Utility-first also fits component frameworks like React and Next.js. You're already thinking in reusable components, so putting styles at the component level is the obvious next step. Build a `<Button>` once, style it with Tailwind utilities, reuse it everywhere. Reuse happens at the component level instead of the CSS level, which is far more intuitive.
## How instant feedback taught me to design
The real change came when I paired Tailwind with a hot-reloading dev server in Next.js. Every class change showed up on the page instantly. No build step, no cache clearing, no refresh. Type and see.
That feedback loop changed how I learned design. I could try different spacing, colour combinations and layouts in seconds instead of minutes. When something looked off, I fixed it on the spot. When something worked, I noticed *why*.
Before Tailwind I'd never have spent time experimenting with design, because the cycle was too slow and annoying. With instant visual feedback it stopped being a chore and started being play. I learned more about spacing, typography and visual hierarchy in a few months of Tailwind than in years of traditional CSS.
## The framework that won, but can't pay the bills
Then the story gets ironic. Tailwind has basically won the CSS framework war. In the State of CSS survey its retention sits in the high 70s, so roughly three out of four developers who try it keep using it. Bootstrap is around 45%. Tailwind powers over 617,000 websites, including Shopify, GitHub and NASA.
The business behind it is in serious trouble. Revenue is down about 80%. Documentation traffic is down about 40% since early 2023. In early 2026 Tailwind Labs laid off three of its four engineers. Founder Adam Wathan put it bluntly: "If absolutely nothing changed, then in about six months we would no longer be able to meet payroll obligations."
The cause is AI coding tools. Claude, ChatGPT and Copilot were trained on Tailwind's docs and can write Tailwind code directly. Developers don't need the docs site anymore, and the docs site is where Tailwind's paid products, like the Tailwind UI templates, get advertised and sold. The framework got more popular than ever while the business model collapsed under it.

```mermaid
flowchart LR
  A["Developers"] -->|"used to visit"| B["Tailwind docs"]
  B -->|"advertises"| C["Tailwind UI templates"]
  C -->|"revenue"| D["Tailwind Labs"]
  E["AI coding tools"] -->|"trained on"| B
  A -->|"now ask"| E
  E -->|"write Tailwind code, no docs visit"| A
```

That kicked off a wider debate about open-source sustainability with AI around. Someone opened a GitHub issue suggesting Tailwind adopt an LLM-specific licence that would make AI providers pay royalties for using the framework. There's no clean answer. AI tools train on open-source code, make it more popular, remove the reason to visit the creator's paid touchpoints, and the creator goes broke.
## The open-source paradox
I think about this a lot, because without Tailwind we wouldn't be moving this fast in frontend. It made design accessible to developers who never thought of themselves as designers. It lowered the bar so far that AI tools can now produce good-looking interfaces with almost no effort, largely because Tailwind's utility classes give AI a consistent, predictable vocabulary.
If the people building these tools can't support themselves, what happens next? Tailwind v4 shipped with big performance gains, including 40-60% faster builds, so the team is still pushing. The question is whether they can find a business model that works now that AI has broken the link between docs traffic and revenue.
On platforms like .NET MVC, native Tailwind support still isn't smooth without workarounds, which is surprising given TypeScript and .NET are both Microsoft. Better integration there would bring all this to even more developers.
## What Tailwind taught me
Tailwind gave me more than a better way to write styles. It gave me the confidence and the feedback loop to *learn* design. Fast iteration, styles living with components, no more jumping between files: together they made me better at building things that look good.
Whether or not Tailwind Labs sorts out its business, it has already changed how a generation of developers thinks about design. Utility-first proved developers can be designers too, given the right tools.
## References
1. State of CSS Survey, Tailwind CSS retention and usage statistics, [https://stateofcss.com](https://stateofcss.com)
2. Adam Wathan's statement on Tailwind Labs financial situation and layoffs, [https://www.reddit.com/r/SaaS/comments/1rltbbg/tailwind_css_is_more_popular_than_ever_revenue_is/](https://www.reddit.com/r/SaaS/comments/1rltbbg/tailwind_css_is_more_popular_than_ever_revenue_is/)
3. Lew C, "Video Killed the Radio Star, and AI Is Killing Tailwind CSS," Medium, January 2026, [https://medium.com/@lewwybogus/video-killed-the-radio-star-and-ai-is-killing-tailwind-css-b7df35931106](https://medium.com/@lewwybogus/video-killed-the-radio-star-and-ai-is-killing-tailwind-css-b7df35931106)
4. GitHub Issue #2424, "A possible solution to the problem with llms.txt," tailwindlabs/[tailwindcss.com](http://tailwindcss.com), [https://github.com/tailwindlabs/tailwindcss.com/issues/2424](https://github.com/tailwindlabs/tailwindcss.com/issues/2424)
5. Kevin, "Tailwind CSS v4.0: Performance Boosts, Build Times, JIT & More," Medium, November 2025, [https://medium.com/@mernstackdevbykevin/tailwind-css-v4-0-performance-boosts-build-times-jit-more-abf6b75e37bd](https://medium.com/@mernstackdevbykevin/tailwind-css-v4-0-performance-boosts-build-times-jit-more-abf6b75e37bd)
6. Elvis Sautet, "Tailwind CSS Won the War... But We're the Losers," DEV Community, [https://dev.to/elvissautet/tailwind-css-won-the-war-but-were-the-losers-4877](https://dev.to/elvissautet/tailwind-css-won-the-war-but-were-the-losers-4877)
