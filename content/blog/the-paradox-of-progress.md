---
title: "The paradox of progress"
date: "2026-04-11T13:58:00.000+08:00"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

Every time a major platform rolls out a redesign, the internet erupts. YouTube changes its video player, and users call it "the worst UI ever." Snapchat rearranges its interface, and 1.3 million people sign a petition to revert it. Apple introduces Liquid Glass, and forums fill with people refusing to update their phones.
It happens at every scale, from consumer apps to enterprise software. People push back against change even when the change is objectively better. If you design, build or sell anything, you need to understand why, and how to work with it.
## The psychology behind the pushback
Resistance to change is wired into how we think, and it makes sense once you see the mechanics.
Psychologists call it **status quo bias**: our tendency to prefer the current state of affairs, even when alternatives might be better. The Decision Lab defines it as "our preference for the current state of affairs, resulting in resistance to change."
A few related mechanisms feed it. **Loss aversion** means we feel losses roughly twice as strongly as equivalent gains. When a platform removes a feature you relied on, that loss stings more than any new feature excites you. The **endowment effect** makes it worse. We overvalue things because we already have them, including the way we currently do our work.
So when YouTube moves the tabs button behind an ellipsis menu, or Cloudflare rearranges its dashboard navigation, users stop judging the new design on its merits and start mourning something familiar. The old design felt like theirs.
## The graveyard of redesigns
History is full of cautionary tales.
**Snapchat (2017)** made one of the worst missteps. The app jammed Stories in between private messages and rearranged its whole navigation. 83% of App Store reviews for the update were negative. The backlash showed up in Snapchat's quarterly earnings as declining user growth and advertising revenue. The company eventually rolled back many of the changes.
**YouTube** gets a fresh wave of fury with almost every UI update. In 2025, a redesigned video player with new controls and icons was branded "disgraceful" and "the worst change yet" by vocal users. Reddit threads compared it to "a scam website" and called for those responsible to be fired. YouTube even appeared to partially reverse the changes.
**Digg**, once the dominant social news site, pushed a redesign in 2010 that alienated its community so badly that users fled to Reddit in what became known as "the Digg Exodus." The site never recovered.
Enterprise software gets it too. **Cloudflare** users complain regularly when their dashboard gets rearranged, with forum posts titled "Undesirable Changes to Dashboard Interface" and "Dashboard suddenly changed and I can't see WAF custom rules anymore." When people manage their infrastructure on muscle memory, even small navigation changes feel like the rug got pulled.
## Liquid Glass and the cycle of innovation
Apple's Liquid Glass, introduced with iOS 26, is a good case study because it sits in the middle of a cycle.
The design uses translucent, refracting UI elements that overlay content instead of sitting in fixed toolbars. The backlash was immediate. Users complained about readability and battery drain, and called the animations "from 2005." Nielsen Norman Group, one of the most respected UX research firms, published an analysis titled "Liquid Glass Is Cracked, and Usability Suffers." Some users avoided the iOS update entirely because of it.
None of this is new, though. Microsoft shipped transparent, glass-like UI with Windows Aero in Vista back in 2006. It was criticised as resource-hungry, style over substance. Most machines couldn't run it smoothly, and people turned it off to get their performance back.
Nearly two decades later the same idea is back, running on hardware that can handle it. Vista's Aero Glass was called a misstep. Apple's Liquid Glass is called innovation. As one retrospective put it, "What launched to howls of derision has grown into a defining style... a rare case where risky experimentation paid dividends long after the fact."
Some users have already come around. One writer summed up their experience as "I hated it... until I fell in love with it." It goes the same way every time, from shock to rejection to slow adaptation to acceptance.
```mermaid
flowchart LR
  A[Shock] --> B[Rejection]
  B --> C[Gradual adaptation]
  C --> D[Acceptance]
```
## Beyond UX
Resistance to change goes well past visual design.
ERP implementations routinely fail because of user resistance, not technical problems. Panorama Consulting describes this resistance as "often quiet and slow-moving." It shows up as workarounds, shadow processes and passive non-adoption, not outright refusal.
Changing workflows is harder than changing interfaces. A new dashboard layout takes a week to get used to. A new way of managing projects, filing reports or talking to your team can take months, and the productivity dip during that switch is real.
Companies resist structurally too. Legacy systems stick around not because they're good, but because switching costs (time, training, disruption) feel bigger than the cost of staying. Grand Studio describes how organisations "accumulate layers of technology, processes, and teams that, over time, create a tangled web of complexity" that becomes a barrier to change on its own.
## Lessons if you're building things
If you design products, build software or lead any kind of change, handling resistance is part of the job. A few lessons from decades of redesign backlash:
**Gradual beats radical.** Facebook, for all the complaints over the years, has been very good at evolving its interface in small steps. Each change gets some grumbling, but it never faced a Snapchat-level exodus. Small changes let users adapt without feeling like the product was taken from them.
**Involve people early.** Research on ERP resistance keeps finding that employees resist harder when a new system feels "forced onto them." Involving users, even symbolically, creates buy-in. When one manufacturing plant asked supervisors what would make an implementation succeed, instead of defending the technology choice, those same supervisors became advocates.
**Acknowledge what's lost.** Every change removes something. Pretending it doesn't breeds resentment. When YouTube redesigns its player, users lose muscle memory and spatial familiarity. Admitting that cost, instead of only marketing the benefits, builds trust.
**Design the transition as well as the end state.** Good changes come with escape hatches, gradual rollouts and ways to ease in. Apple's Reduce Transparency accessibility setting, for example, lets Liquid Glass sceptics soften the effect while they adjust.
**Give it time, but listen.** Not all backlash is status quo bias. Snapchat's redesign had real usability problems that hurt the business. The skill is telling temporary discomfort apart from real signs that something is broken. If your metrics drop and don't recover, the users might be right.
## The paradox of progress
Users want products to improve. They don't want products to change. Those two wants contradict each other, and working inside that contradiction is the design problem.
The best products make the new feel like a natural extension of the old. When Apple moved from skeuomorphic to flat design with iOS 7, the outcry was huge. Today nobody wants the faux-leather calendars and felt-textured game tables back. Liquid Glass will probably go the same way in a few years.
You can't eliminate resistance. Design change that respects what people value about the present while moving them somewhere better.
The glass that Vista users turned off to save CPU cycles is the same look Apple now sells as the future. The hardware caught up, and people forgot they ever hated it.
## References
1. The Decision Lab, "Status Quo Bias" [https://thedecisionlab.com/biases/status-quo-bias](https://thedecisionlab.com/biases/status-quo-bias)
2. TechCrunch, "Snapchat's big redesign bashed in 83% of user reviews" [https://techcrunch.com/2018/01/11/snapchat-redesign-uninstall/](https://techcrunch.com/2018/01/11/snapchat-redesign-uninstall/)
3. Radhika Dutt, "What we can learn from Snapchat's failed redesign," Radical Product [https://medium.com/radical-product/what-we-can-learn-from-the-snapchats-failed-redesign-edbe80cea568](https://medium.com/radical-product/what-we-can-learn-from-the-snapchats-failed-redesign-edbe80cea568)
4. Creative Bloq, "Everybody's roasting YouTube's new web design" [https://www.creativebloq.com/web-design/ux-ui/is-the-new-youtube-ui-design-really-that-bad](https://www.creativebloq.com/web-design/ux-ui/is-the-new-youtube-ui-design-really-that-bad)
5. UNILADTECH, "YouTube update slammed by users as 'the worst change yet'" [https://www.uniladtech.com/social-media/youtube/disgraceful-youtube-update-slammed-by-users-as-worst-change-yet-435652-20250423](https://www.uniladtech.com/social-media/youtube/disgraceful-youtube-update-slammed-by-users-as-worst-change-yet-435652-20250423)
6. Nielsen Norman Group, "Liquid Glass Is Cracked, and Usability Suffers in iOS 26" [https://www.nngroup.com/articles/liquid-glass/](https://www.nngroup.com/articles/liquid-glass/)
7. Six Colors, "iOS 26 Review: Through a glass, liquidly" [https://sixcolors.com/post/2025/09/ios-26-review-through-a-glass-liquidly/](https://sixcolors.com/post/2025/09/ios-26-review-through-a-glass-liquidly/)
8. Windows Forum, "Windows Vista's Aero UI: The Birth of Glass Transparency in Modern UI Design" [https://windowsforum.com/threads/windows-vistas-aero-ui-the-birth-of-glass-transparency-in-modern-ui-design.369320/](https://windowsforum.com/threads/windows-vistas-aero-ui-the-birth-of-glass-transparency-in-modern-ui-design.369320/)
9. Panorama Consulting, "The Quiet Form of ERP User Resistance No One Talks About" [https://www.panorama-consulting.com/the-quiet-form-of-erp-user-resistance-no-one-talks-about/](https://www.panorama-consulting.com/the-quiet-form-of-erp-user-resistance-no-one-talks-about/)
10. Grand Studio, "Drowning in Complex Enterprise UX? Design Your Way Out" [https://www.grandstudio.com/simplifying-enterprise-ux-complexity/](https://www.grandstudio.com/simplifying-enterprise-ux-complexity/)
11. SUE Behavioural Design, "Status Quo Bias at Work: Why Organisations Resist Change" [https://www.suebehaviouraldesign.com/en/blog/status-quo-bias-at-work/](https://www.suebehaviouraldesign.com/en/blog/status-quo-bias-at-work/)
12. Bonjoy, "Managing Change Resistance During Enterprise Digital Transformation" [https://bonjoy.com/articles/managing-change-resistance/](https://bonjoy.com/articles/managing-change-resistance/)
