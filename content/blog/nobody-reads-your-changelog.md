---
title: "Nobody reads your changelog"
date: "2026-04-05"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

You shipped 47 features last quarter. Nobody noticed.
That's normal for most product teams. Engineering celebrates, PMs update the roadmap, the changelog gets a new entry, and then nothing happens. Users find the feature three weeks later by accident and ask support, "Was this always here?"
The gap between building and communicating has never been wider. Code is now absurdly fast to write, and storytelling hasn't kept up. We've optimized every step of the development pipeline except the one users care about: telling them what changed and why they should care.
## The changelog nobody asked for
Most changelogs read like git commit messages wearing a polo shirt. Technically accurate, completely forgettable.
An Atlassian Community analysis found nearly 70% of release notes go unread. The updates matter, but the notes don't engage anyone. The average SaaS changelog is text-heavy, full of jargon, buried on a website and impossible to share. It's written for the builder instead of the user.
A thread in r/ProductManagement put it bluntly: "Everyone agrees that nobody reads Internal Release Notes. Why do you still use it?" The replies said a lot. Teams keep writing them out of habit, compliance or a vague sense of duty. Almost nobody writes them believing anyone will read them.
People do care about updates. The format is broken. Changelogs were designed for software that shipped quarterly to patient users. Software now ships daily, and your changelog competes with TikTok for attention.
## The companies that narrate better
A few companies have figured this out. They ship features and tell stories about them, and the engagement gap is huge.
**Linear** is the most cited example. The average SaaS product sees 10 to 15 percent of users interact with its changelog, and Linear reportedly gets engagement many times higher. It comes down to craft. Every update has GIFs, screenshots and icons. The writing focuses on benefits and stays relatable instead of technical. Bug fixes and small improvements go in collapsible dropdowns so they don't clutter the main story. And Linear pushes updates through several channels: in-app, email and social media. Its changelog is a product in its own right, not a dusty archive.
Linear's own product method docs explain why it bothers: "Writing a changelog benefits both internal and external communication. Internally, it helps your team to track progress and reflect on what they have achieved. Externally, it keeps users informed about what's new and demonstrates your commitment to improving the product."
**Vercel** does it differently with Ship events. Instead of drip-feeding updates through a changelog, it batches announcements into high-energy conferences and themed weeks. Ship 2025 drew over 1,200 people to New York City. Ship AI followed months later. Each event turns infrastructure updates, the kind people normally ignore, into something to get excited about. It's the product launch model applied to continuous delivery.
Vercel's approach works because it builds a story arc. Instead of "we added X," the message becomes "here's where the platform is going and how these pieces fit." With that context, a list of features reads as a direction.
**Arc** from The Browser Company went further and turned release notes into YouTube videos. Its "What's new in Arc" playlist made browser updates feel like episodes of a show you'd want to watch. The updates were personal, visual and short, and they showed the people behind the features. Arc proved the medium matters as much as the message.
## Distribution beats product, even inside the product
Tech keeps relearning that distribution beats product. The best product with no distribution loses to a decent product with great distribution. People usually apply that to go-to-market, but it holds inside the product too.
A feature nobody hears about might as well not exist. A user who doesn't know about a capability can't use it. A silent ship is close to no ship.
That puts a tax on every feature. Building, testing and deploying isn't enough. You also have to sell it, and selling to existing users is often harder than selling to new ones. New users see the product fresh. Existing users have habits and mental models, and a bullet point in a changelog won't break through them.
For indie developers and small teams the tax is brutal. Solo builders ship constantly, sometimes several times a day. Each feature is hours or days of work, but getting anyone to notice a single update can take more effort than building it did. On a team of one, the communication load is huge relative to everything else.
## The AI paradox
The obvious follow-up is whether AI can fix this. If good release notes take too much time and effort, AI should help.
Tools already exist. Aha! offers AI release note drafting that analyzes completed features and groups them by type. GitHub Marketplace has AI release note generators that turn pull requests into summaries. The pitch: turn raw changelogs into customer-friendly stories in minutes instead of hours.
There's an ironic loop, though. AI can write more polished release notes faster. But users are getting more skeptical of AI-generated content. If your release notes read like a machine wrote them, users will treat them that way and skim or skip them.
The companies winning at product communication win because it feels human, intentional and crafted, not because the writing is efficient. Linear's changelog works because someone clearly cared about every word and screenshot. Arc's videos worked because real people showed their faces and personalities. Vercel's Ship events work because they create real excitement in a room full of people.
AI might be fine for the first draft. The last mile, the part that makes someone stop scrolling and pay attention, still needs a human.
## What good communication looks like
The companies that do this well share a few traits.
First, they write about benefits, not features. Linear's product communication explicitly avoids comparatives like "faster, better, more, easier, simpler." It focuses on capabilities (binary statements about what the product can do) and how those capabilities feel to the user. "Leave your charger at home" instead of "longer battery life."
Second, they pick the right medium. A changelog entry fits minor fixes. A video fits visual features. A launch event fits platform shifts. Matching the medium to the size of the update tells users something too. When everything is a changelog entry, nothing feels important.
Third, they distribute hard. The best update in the world is useless on a page nobody visits. In-app notifications, email digests, social posts and community discussions all belong in the plan. As one analysis of Linear's strategy noted, its updates are designed to be social-ready and shareable instead of static and buried.
Fourth, they batch sensibly. Not every update needs its own announcement. Grouping related changes into one story, like Loops does with its weekly batched releases, creates momentum. It's raining features instead of drizzling them one forgettable drop at a time.
Finally, they treat communication as part of building the product. Teams that write great changelogs don't need reminding. They believe, correctly, that a feature nobody was told about is unfinished.
## The real cost of silence
Shipping without communicating is a product problem as much as a marketing one.
When users don't know about new features, they build workarounds. They request features that already exist. They churn because they think the product has stopped improving. Support answers questions that good release notes would have prevented.
The cost compounds. Every unnoticed feature is a missed chance to show value, build trust and deepen engagement. Over time, the product that ships in silence becomes the one users describe as "it hasn't changed much."
You shipped 47 features last quarter. Find out how many of your users know they exist.
## References
1. "No One Reads Your Release Notes: Here's What They'll Watch Instead," Atlassian Community, October 2025. [Link](https://community.atlassian.com/forums/App-Central-articles/No-One-Reads-Your-Release-Notes-Here-s-What-They-ll-Watch/ba-p/3130089)
2. "Everyone agrees that nobody reads Internal Release Notes. Why do you still use it?" Reddit r/ProductManagement. [Link](https://www.reddit.com/r/ProductManagement/comments/jvy1gn/everyone_agrees_that_nobody_reads_internal/)
3. "Linear's Changelog Strategy: A Deep Dive (And What You Can Learn)," Honest Money by George Pu. [Link](https://blog.getsimpledirect.com/linears-changelog-strategy-a-deep-dive-and-what-you-can-learn/)
4. "Write a changelog," Linear Method, Principles & Practices. [Link](https://linear.app/method/introduction)
5. "Building Product the Linear Way," Nick White, Substack. [Link](https://substack.com/home/post/p-156403632)
6. "Vercel Ship 2025 recap," Vercel Blog. [Link](https://vercel.com/blog/vercel-ship-2025-recap)
7. "Public changelog best practices & examples," [Cycle.app](http://Cycle.app) Blog. [Link](https://www.cycle.app/blog/public-changelog-best-practices-examples-make-your-product-shine-with-stunning-release-notes)
8. "Introducing AI-Powered Release Notes," Aha! Blog. [Link](https://www.aha.io/blog/introducing-ai-powered-release-notes)
9. "AI-Powered Release Notes Customers Actually Read," Modexa, Medium. [Link](https://medium.com/@Modexa/ai-powered-release-notes-customers-actually-read-dbe9b65163a3)
