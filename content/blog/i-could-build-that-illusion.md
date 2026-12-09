---
title: " “I could build that” illusion"
date: "2026-04-28T14:09:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: ["Open Source","Startups","SaaS","Marketing","Distribution","Pricing","Moats","Security","Privacy","Documentation","Coding","Economics"]
---

You see a product, poke around for ten minutes, and the familiar thought shows up: "I could build that in a weekend." Maybe you could. The login screen, the dashboard, the CRUD, the basic features. That part was never hard.
You probably do have the skill. You're comparing the wrong things: you see the tip of the iceberg and guess the weight of the whole thing.
## The clone is the easy part
With modern frameworks, open-source libraries, and AI-assisted coding, copying the core of most software products has never been faster. A to-do app, a CRM, a project tracker, a landing page builder: you can have a working prototype in days.
A prototype is not a product, and a product is not a business.
When you use someone else's software, you see the polished surface: the interface, the features, the flow. You don't see years of decisions underneath. Edge cases handled at 2 AM. Migration scripts from three database schemas ago. Billing logic that handles proration, refunds, tax jurisdictions, and failed payments. The monitoring that pages someone when a background job quietly stops running.
Cloning the visible 10% is easy. The invisible 90% is what breaks you.
## Three different games
"I could build that" also lumps very different things together. Building something as a personal project, as open source, and as a business are three different jobs. They all start with writing code and split apart almost immediately.
**Personal projects** are forgiving. You're the only user. You can cut corners, skip tests, hardcode values, and deploy from your laptop. If it breaks at 3 AM, nobody cares. The feedback loop is short and the stakes are low. This is where most developers build their sense of how long things take, and it's exactly why that sense misleads them once the context changes.
**Open-source projects** add social and technical complexity. Now you need documentation and a contribution guide. You get issues from people running your code on operating systems you've never tested. You have to make architectural decisions that won't box you in two years from now, because other people build on your choices. You review pull requests from strangers, keep backward compatibility, and communicate breaking changes. And it's usually unpaid. A 2020 Tidelift survey found that 46% of open-source maintainers have experienced burnout, rising to 58% for maintainers of widely used projects.
**Businesses** are another world. You need everything from the open-source track, plus infrastructure, uptime guarantees, payment processing, customer support, legal compliance, marketing, distribution, onboarding, and retention. Each is its own discipline with its own ways to fail. Industry analyses say software maintenance alone can be up to 60% of total lifetime cost, and that's before the cost of getting and keeping customers.
Saying "I could build that" about a business is like saying "I could paint that" in a gallery. Sure, you could paint a canvas. Could you curate a collection, lease a building, attract visitors, manage staff, and stay solvent for a decade?
## Why the illusion persists
Developers fall for this more than most because their core skill, writing code, maps so directly onto the thing they can see. When you can build software, every product looks like software. But most successful products are only incidentally software. They're bundles of trust, distribution, operational reliability, and years of understanding their users.
There's some Dunning-Kruger here, though not the cartoon version. Developers are not clueless. Expertise in building the thing creates a blind spot for the neighbouring work: shipping, selling, supporting, and sustaining it. The better you are at code, the easier it is to underrate everything that isn't code.
It's also why so many developer-founded startups over-invest in engineering and under-invest in distribution. The code feels like the real work. Marketing feels like a distraction. But the best product doesn't always win. The best-distributed one does.
## The real complexity checklist
Next time you think "I could build that," run through what "that" actually involves:
- **Infrastructure**: Servers, CDN, backups, monitoring, auto-scaling, disaster recovery. Who gets paged at 3 AM when the database runs out of disk space?
- **Payments**: Subscription management, invoicing, failed charge retries, refunds, proration, tax compliance across jurisdictions, fraud detection.
- **Security**: Authentication, authorization, data encryption, vulnerability patching, compliance certifications, penetration testing.
- **Support**: Bug reports, feature requests, onboarding help, documentation, status pages, incident communication.
- **Legal**: Terms of service, privacy policies, data processing agreements, GDPR/CCPA compliance, export controls.
- **Distribution**: SEO, content marketing, partnerships, sales outreach, product-led growth funnels, referral programs.
- **Maintenance**: Dependency updates, database migrations, API versioning, backward compatibility, performance optimization, technical debt management.
Any one of these can be a full-time job. Together they're most of what makes a product succeed or fail, and none of them is writing new features.
## The useful version of the instinct
The instinct comes from confidence, curiosity, and ambition. It only goes wrong when it stops at the code.
The honest version is: "I could build a prototype of that." That's almost certainly true, and it's a great place to start. But between a prototype and a product people pay for there's a canyon of unglamorous work that never shows up in demo videos or launch tweets.
The developers who ship successful products know the code is the easy part, and they do all the hard parts anyway. Building the fastest clone is not what sets them apart.
## References
1. [Tidelift 2020 Open Source Maintainer Survey](https://tidelift.com/about/press-releases/survey-of-open-source-software-maintainers-confirms-high-rates-of-unpaid-volunteer-work-and-burnout)
2. [Hidden Software Development Costs: What Businesses Overlook, Software Logic](https://softwarelogic.co/en/blog/hidden-software-development-costs-what-businesses-overlook)
3. [7 Hidden Costs That Sink Your Software Project, Dirox](https://dirox.com/post/hidden-costs-software-development)
4. [The Iceberg Principle in Software Products, Sean Flaherty](https://theseanflaherty.medium.com/software-architecture-imperatives-b0162dbc7ed2)
5. [The Dunning-Kruger Effect and Its Impact on Software Projects, Robert Nash](https://www.linkedin.com/pulse/dunning-kruger-effect-its-impact-software-projects-robert-nash-ovz3e)
6. [The Illusion of Building, r/programming](https://www.reddit.com/r/programming/comments/1rlgcs9/the_illusion_of_building/)
