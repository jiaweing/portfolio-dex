---
title: "Loading screens and error pages"
date: "2026-03-22T18:00:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

Nobody talks about the moments between the moments. Your app loads. A page breaks. A file uploads. Loading screens and error pages hold every digital experience together, and most teams treat them as afterthoughts. They shape how people *feel* about your product more than you'd expect.
The best products get these details right. The worst don't even try.
## Why these moments matter
Users are impatient. Research keeps showing that perceived wait time feels much longer than actual wait time. Unoccupied time drags. A 3-second wait can feel like 10 if nothing is happening on screen. If users are engaged or informed during that same window, they perceive the wait as up to 30% shorter.
Errors work the same way. A broken link or missing page doesn't have to feel like a dead end. Handled with care, it can feel like a gentle redirect, or even a small moment of delight.
These in-between states are where trust gets built or lost. A good loading screen says "we're working on it." A thoughtful error page says "we've got you, here's what to do next." A blank screen or a bare error code says nothing, and people notice the silence.
## The psychology of waiting
How people experience time while waiting is very subjective. A few principles from psychology and UX research explain it:
- **Occupied time feels shorter than unoccupied time.** Give people something to look at, read or interact with, and the wait shrinks in their head.
- **Known durations feel shorter than unknown ones.** A progress bar that moves forward is easier to sit through than a spinner that loops forever. Users can plan around a known wait.
- **Explained waits are easier to tolerate.** When people know *why* they're waiting, like "processing your upload" or "connecting to server," they're more patient than when they're left guessing.
- **Anxiety makes time stretch.** If a user can't tell whether the system is working or frozen, every second feels longer. Silence breeds doubt.
These ideas drive the design choices behind every loading pattern you see online.
## Loading screen patterns that work
Loading indicators aren't interchangeable. The right one depends on how long the wait is, what's loading, and how well you can predict the duration.
### Skeleton screens
Skeleton screens are now the default for full-page loads. Instead of a blank page or a spinner, you render a wireframe-like placeholder that mimics the layout of the incoming content. Gray boxes stand in for images, thin lines for text, and the page structure is visible before any real data arrives.
LinkedIn, Facebook and YouTube all do this. It's subtle but it works: users start building a mental model of the page before it loads. When the real content shows up, there's less to process, because the brain already has the layout.
Some skeleton screens add a shimmer, a pulsing gradient that moves across the placeholder shapes. It keeps users visually engaged and shows the system hasn't stalled.
One caveat: skeleton screens work best for waits under 10 seconds. Past that, users need clearer feedback on progress.
### Progress bars
For longer, deterministic tasks, progress bars are still the gold standard. They give users a sense of scale, a visible finish line, and a way to estimate how much longer it'll take.
A good progress bar always moves forward. Research on perceived performance shows users hate a bar that stalls, especially near the end. A common trick is an ease-in animation so the bar seems to speed up, which leaves people with an impression of speed.
Progress bars suit uploads, downloads, file conversions, and any process where you can reasonably estimate completion.
### Spinners and when to use them
Spinners, the classic rotating circle, are indeterminate. They say "something is happening" and nothing about how long. That makes them a bad choice for full-page loads or anything longer than a few seconds.
Where spinners do work is small, contained interactions. A button that briefly spins after a click. A single card loading inside a dashboard. A table row refreshing after an edit. In these micro-contexts a spinner gives just enough feedback without overpromising.
### Step indicators
For multi-stage processes, step indicators break a long wait into chunks. Instead of one long progress bar, you show the current phase: "Connecting to server," "Processing data," "Generating report." Users may not know the total duration, but they can see the system moving through distinct stages.
This works especially well for AI features, where processing times are unpredictable.
### The labor illusion
Sometimes you *want* the system to look like it's working hard, even when the operation is nearly instant. This is the labor illusion, or benevolent deception. A short, deliberate delay with a progress animation tells users something meaningful just happened.
Think of email apps that give you a 5-second window to undo a send, or financial tools that pause briefly after running a "security check." The wait isn't technically needed, but it builds confidence in the result.
## Error pages that don't feel like dead ends
Now for what happens when something breaks.
The default 404, "Page Not Found," breaks every rule for good error messages. It's technical, vague, and gives no way forward. Nielsen Norman Group's classic analysis says a good error message uses plain language, describes the specific problem, and suggests constructive next steps.
### What a good error page does
A good error page does three things:
1. **Acknowledges the problem clearly.** "We couldn't find that page" beats "404 Not Found." Skip the jargon.
2. **Explains what might have gone wrong.** Maybe the link is old, the URL was mistyped, or the content moved. Naming likely causes lets users diagnose it themselves.
3. **Offers a way forward.** A search bar, links to popular pages, a button home, or some mix. The point is to keep people on your site instead of bouncing.
### Creative error pages as brand moments
Some companies use error pages for brand expression. A playful illustration, a clever line of copy, or a mini-game can turn a frustrating moment into a memorable one.
Slack's error page has quirky illustrations. GitHub's shows a parallax Star Wars-inspired scene. Figma leans into its design identity with interactive visuals. Beyond being fun, they show the company cares about details even in places most users rarely see.
Creativity should never beat clarity, though. The error page's main job is still helping the user recover. An elaborate animation is worthless if the user can't find their way back to useful content.
### Error states beyond 404s
Error pages aren't only for missing URLs. Good error handling covers a range of cases:
- **Network failures.** "You seem to be offline. We'll retry when your connection is back."
- **Server errors.** "Something went wrong on our end. We're looking into it."
- **Permission issues.** "You don't have access to this page. Here's who to contact."
- **Empty states.** Not technically errors, but a blank dashboard or empty search result can feel like one. A helpful message and a clear call to action fix most of it.
Each one deserves the same care as a 404 page: plain language, honesty about what happened, and a clear next step.
## Checklist
If you're building or improving a product, here's a quick checklist for these in-between moments.
**For loading screens:**
- Match the indicator to the wait time. Under 1 second, do nothing. 1 to 10 seconds, use skeleton screens or spinners. Over 10 seconds, use progress bars or step indicators.
```mermaid
flowchart LR
  A{Expected wait} -->|"Under 1s"| B[Show nothing]
  A -->|"1 to 10s"| C[Skeleton screen or spinner]
  A -->|"Over 10s"| D[Progress bar or step indicator]
```
- Always show that the system is working. Silence is the enemy.
- Think about the perceived value of the task. High-stakes operations can benefit from a slight deliberate delay.
- Test on slow connections. Your loading experience might be invisible on fast wifi and very visible on mobile data.
**For error pages:**
- Replace default error pages with custom ones. Even a simple improvement helps.
- Write in plain language. No error codes without context.
- Always give a way forward: search, navigation, or a link home.
- Design error pages with the same care as the rest of the product.
## The details are the product
Loading screens and error pages aren't glamorous. They don't make it into pitch decks or launch posts. They are where your product's character shows.
When someone hits a broken link and lands on a helpful page that guides them back, that's trust. When a skeleton screen slides smoothly into real content, that's polish. These small moments add up to the feeling of quality that separates good software from great software.
## References
1. Nielsen Norman Group, "Skeleton Screens 101" [https://www.nngroup.com/articles/skeleton-screens/](https://www.nngroup.com/articles/skeleton-screens/)
2. Nielsen Norman Group, "Improving the Dreaded 404 Error Message" [https://www.nngroup.com/articles/improving-dreaded-404-error-message/](https://www.nngroup.com/articles/improving-dreaded-404-error-message/)
3. Pencil & Paper, "UX Design Patterns for Loading" [https://www.pencilandpaper.io/articles/ux-pattern-analysis-loading-feedback](https://www.pencilandpaper.io/articles/ux-pattern-analysis-loading-feedback)
4. Flowwies Studio, "Psychology of Loading States: Reduce Perceived Wait" [https://flowwies.blog/psychology-of-loading-states-reduce-perceived-wait-c6da1afa2d28](https://flowwies.blog/psychology-of-loading-states-reduce-perceived-wait-c6da1afa2d28)
5. LogRocket Blog, "Users hate waiting: Here's how to make loading screens a bit enjoyable" [https://blog.logrocket.com/ux-design/loading-screens-ux-design/](https://blog.logrocket.com/ux-design/loading-screens-ux-design/)
6. Userpilot, "The Loading Screen: How to Improve UX During Loading Times" [https://userpilot.com/blog/loading-screen/](https://userpilot.com/blog/loading-screen/)
7. UX Collective, "Loading UX: make users not care about having to wait" [https://uxdesign.cc/loading-ux-make-users-not-care-about-having-to-wait-c3b02a0220b5](https://uxdesign.cc/loading-ux-make-users-not-care-about-having-to-wait-c3b02a0220b5)
8. Mejtoft, T., Långström, A., & Söderström, U., "The effect of skeleton screens," Proceedings of the 36th European Conference on Cognitive Ergonomics, 2018
