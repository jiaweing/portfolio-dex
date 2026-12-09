---
title: "If nobody is writing code"
date: "2026-03-25T00:55:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

Programming languages have always been about one thing: abstraction. Machine code abstracted circuits. Assembly abstracted machine code. FORTRAN abstracted assembly. Python abstracted memory management. Every layer moved us further from the metal and closer to plain intent.
Now AI writes the code. Dario Amodei, CEO of Anthropic, predicted in early 2025 that AI would be writing 90% of code within months, and essentially all of it within a year. Stack Overflow's 2025 Developer Survey found that 65% of developers already use AI coding tools at least weekly. It's obvious where this is heading.
So this question keeps bugging me: if nobody writes code anymore, what was all that evolution for? The languages, the programming styles, the flamewars over tabs versus spaces, React versus Vue, Python versus everything. Was it all just a prerequisite? Scaffolding AI needed before it could stand on its own?
## The longest ladder ever built
Look at the timeline. Ada Lovelace wrote the first algorithm in 1843 for a machine that barely existed. Konrad Zuse created Plankalkül in the 1940s. FORTRAN arrived in 1957. Then C, C++, Java, Python, JavaScript, TypeScript, Rust, and hundreds more. Each one a rung on a ladder reaching toward something.

```mermaid
timeline
  1843 : Ada Lovelace writes the first algorithm
  1940s : Konrad Zuse creates Plankalkül
  1957 : FORTRAN
  Later : C, C++, Java, Python, JavaScript, TypeScript, Rust
  2025 : AI writes the code
```

Every new language solved a problem the last one couldn't. C gave us portability. Java gave us "write once, run anywhere." Python gave us readability. TypeScript gave JavaScript a spine. But what if the thing they were all converging on wasn't human productivity? What if it was legibility for machines?
Higher-level languages make code easier for people to write, and they also make intent clearer. Python reads almost like pseudocode. TypeScript labels what things are. React describes what the UI should look like, not how to draw it. Each generation moved closer to describing *what* you want instead of *how* to do it.
That's exactly what AI needs: a deterministic, structured way to express intent.
## Nobody reads the code anymore
This is the part that unsettles me most. Nobody writes the code, and more and more, nobody reads it either.
Software engineer Peter Steinberger has said openly that he stopped reading AI-generated code. He's not alone. A 2026 Sonar survey found that 48% of developers think AI-generated code is incorrect, yet adoption keeps climbing. Stack Overflow reported that developer trust in AI tools dropped 11 percentage points between 2024 and 2025, even as usage surged.
The Black Duck 2026 OSSRA report found that average open source vulnerabilities per codebase more than doubled, up 107%, with 87% of audited codebases containing at least one vulnerability. Security researchers have found AI coding tools fail XSS security checks 86% of the time and produce hard-coded secrets in over 35% of cases.
Code that nobody writes, nobody reviews, and nobody fully understands, running everything.
## Was code always meant for machines?
The irony is strange. We spent decades making programming languages more readable for humans. We fought for clean code, meaningful variable names, elegant abstractions. We wrote books about code as craft, as literature, as communication between people.
Maybe we had it backwards. Maybe the real audience was never other humans. Maybe every step toward natural language was quietly preparing code to be the native tongue of a non-human intelligence.
Programming languages are formal systems for expressing logic. Strict syntax, unambiguous semantics, deterministic behaviour. That's not how humans naturally think. It's exactly how you'd design a training signal for a reasoning machine.
Seen that way, the whole history of programming looks less like toolmaking and more like building a bridge. We needed a way to turn fuzzy human intent into precise machine execution. Programming languages were the bridge, and now AI can walk across it in both directions.
## The scaffold doesn't disappear
This is where the metaphor breaks. Scaffolding comes down when the building is done. Programming languages aren't going anywhere.
AI doesn't generate code from nothing. It generates code *in* programming languages, trained on decades of human-written code. The patterns, idioms, and architecture decisions baked into millions of repositories are what make AI fluent. No corpus, no AI coder.
As Alexandru Nedelcu argues, the source of truth is still the source code. Higher-level languages matter even for AI agents because they keep intent, constraints, and design decisions that lower-level representations throw away. Assembly runs, but it's a lossy format for meaning. The evolution of programming languages wasn't wasted. It built a knowledge base dense enough for AI to learn from.
Code is still the specification, the contract between what you want and what the machine does. What's changing is who writes the first draft.
## The real question
Honestly, "what's the point of code?" is a stand-in for a bigger question: what's the point of *us* in the loop?
I think the answer hasn't changed. Code was never the hard part. Knowing what to build was. Understanding the problem, making tradeoffs, deciding what matters: those are human problems. AI can generate a thousand lines in seconds, but it can't tell you whether you're solving the right problem.
The most dangerous developer in 2026 is the one who ships AI-generated code without understanding what it does, more than the one who refuses to use AI. The evolution of programming was a ladder to lift us out of the syntax and into the thinking, not to make humans obsolete.
Maybe that was the point all along.
## References
1. Stack Overflow, "2025 Developer Survey: AI Section": [https://survey.stackoverflow.co/2025/ai/](https://survey.stackoverflow.co/2025/ai/)
2. MIT Technology Review, "AI coding is now everywhere. But not everyone is convinced." (December 2025): [https://www.technologyreview.com/2025/12/15/1128352/rise-of-ai-coding-developers-2026/](https://www.technologyreview.com/2025/12/15/1128352/rise-of-ai-coding-developers-2026/)
3. Forbes, "Myth Or Reality: Will AI Replace Computer Programmers?" (August 2025): [https://www.forbes.com/sites/bernardmarr/2025/08/04/myth-or-reality-will-ai-replace-computer-programmers/](https://www.forbes.com/sites/bernardmarr/2025/08/04/myth-or-reality-will-ai-replace-computer-programmers/)
4. Yahoo Finance, "Anthropic CEO Predicts AI Models Will Replace Software Engineers In 6-12 Months" (January 2026): [https://finance.yahoo.com/news/anthropic-ceo-predicts-ai-models-233113047.html](https://finance.yahoo.com/news/anthropic-ceo-predicts-ai-models-233113047.html)
5. Black Duck, "2026 OSSRA Report: Open Source Vulnerabilities Double as AI Soars": [https://www.blackduck.com/blog/open-source-trends-ossra-report.html](https://www.blackduck.com/blog/open-source-trends-ossra-report.html)
6. Stack Overflow Blog, "Mind the gap: Closing the AI trust gap for developers" (February 2026): [https://stackoverflow.blog/2026/02/18/closing-the-developer-ai-trust-gap/](https://stackoverflow.blog/2026/02/18/closing-the-developer-ai-trust-gap/)
7. Alexandru Nedelcu, "Programming Languages in the Age of AI Agents" (November 2025): [https://alexn.org/blog/2025/11/16/programming-languages-in-the-age-of-ai-agents/](https://alexn.org/blog/2025/11/16/programming-languages-in-the-age-of-ai-agents/)
8. Sonar, "State of Code Developer Survey" (2026), reported via Medium: [https://tomaszs2.medium.com/programmers-dont-trust-ai-survey-reveals-48-think-ai-code-is-incorrect-3f348e9c719f](https://tomaszs2.medium.com/programmers-dont-trust-ai-survey-reveals-48-think-ai-code-is-incorrect-3f348e9c719f)
9. Computer History Museum, "Software & Languages Timeline": [https://www.computerhistory.org/timeline/software-languages/](https://www.computerhistory.org/timeline/software-languages/)
10. DEV Community, "Reports of Code's Death Are Greatly Exaggerated" (2026): [https://dev.to/onsen/reports-of-codes-death-are-greatly-exaggerated-227g](https://dev.to/onsen/reports-of-codes-death-are-greatly-exaggerated-227g)
