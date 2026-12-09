---
title: "Is AI writing all code now?"
date: "2026-05-29T15:44:00.000+08:00"
lastEdited: "2026-05-28T16:07:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["LLMs","Prompt Engineering","Models","Claude","OpenAI","Anthropic","Google","Microsoft","Coding","SaaS","Vibe Coding","Productivity","Career","Hiring","Security"]
---

A year ago, saying "I vibe coded this" would get you laughed out of most engineering circles. The term carried a whiff of recklessness, the implication that you were shipping code you didn't understand and didn't care to. Experienced developers dismissed it as a toy for hobbyists. Hiring managers saw it as a red flag.
By March 2026 the conversation has flipped. AI is writing most of the code, not just assisting. GitHub Copilot crossed 20 million users in mid-2025. Around 41% of all code written in 2025 was AI-generated, and projections for 2026 put that number well above 50% in high-adoption organizations. A study from the Complexity Science Hub found that AI-assisted coding in the US jumped from roughly 5% in 2022 to nearly 30% by the end of 2024, and the climb has steepened since.
AI already writes the code. The open question is what happens when humans have to make sense of it.
## Mainstream
I have written before about how [the paradigm has changed](https://www.notion.so/31b0023f0e838098be7cc0c4c2b29857), how the cost of turning an idea into working software has collapsed to nearly zero. I have also covered [the rise of vibe coding](https://www.notion.so/31b0023f0e8380c39909d0ceeebcd63a) and why experienced developers benefit most from these tools. AI-assisted coding went from fringe to default faster than almost anyone predicted.
The 2025 Stack Overflow Developer Survey found that 84% of developers use or plan to use AI coding tools. Companies are setting explicit targets. One SaaS company publicly shared its 2026 goal: 80% of code AI-generated, with frontend reaching 100%. Google reported that 25% of their code is now AI-assisted. Anthropic's CEO predicted AI would write 90% of code within months.
The stigma is gone, and using AI to write code is the expected default. If you told a team in 2024 that you were manually writing every line, some people would have called you principled. In 2026, they would call you slow.
## Why it got accepted
Partly the tools got better. Models like Claude, GPT-4, and a wave of open-source alternatives got much better at producing working, idiomatic code. As I explored in [Vibe code 101](https://www.notion.so/31b0023f0e8380f6ab11ff987e31508e), the practical tips for effective AI-assisted coding have matured alongside the tools. Developers learned how to steer, review, and iterate rather than blindly accept.
The bigger shift was cultural. Once enough senior engineers started openly using AI tools, the permission structure changed. When Google's own engineering teams adopt it, when respected voices like Addy Osmani write detailed guides on LLM coding workflows, when The Pragmatic Engineer newsletter opens 2026 by asking "when AI writes almost all code, what happens to software engineering?", the conversation moves from "should we?" to "how do we?"
Sonar's 2025 State of Code report captured the tension: 42% of code is now AI-assisted, and that number is expected to reach 65% within two years. Yet 96% of developers say they don't fully trust AI-generated code. We use these tools constantly while staying uneasy about what they produce.
That unease points to a real problem the industry has barely begun to address.
## The code review problem
When AI writes a few functions here and there, code review is straightforward. You read the output, check the logic, verify edge cases, and move on. That workflow made sense when AI was generating 10% or 20% of a codebase.
But what happens when AI generates thousands of lines in a single session? What happens when a pull request lands with 10,000 lines of changes, all coherent, all syntactically correct, all passing tests, and you have no idea why any particular decision was made?
AI-generated code is not wrong the way human code is wrong. It does not have typos or forgotten semicolons. It fails in subtler ways: architectural choices that seem reasonable in isolation but create problems at scale, implicit assumptions about data flow that were never discussed, security patterns that are technically correct but inappropriate for your specific threat model.
The Pragmatic Engineer newsletter said what software engineering means is changing. When AI writes most of the code, the developer's job becomes less about *writing* and more about *understanding*. And understanding code you did not write, code that has no commit history of incremental human decisions, code that was generated wholesale from a prompt, is hard.
I touched on this in [Code has become too fast](https://www.notion.so/31b0023f0e8380888a45ecd657de80e1), where I noted that building is no longer the constraint. The METR study I referenced there found that experienced open-source developers actually took 19% longer to complete tasks when using AI tools, even though they believed AI had sped them up. Part of that gap is the hidden cost of review: the time spent reading, evaluating, and sometimes rewriting AI output that looks right but is not quite right.
## Why the "yuck" factor faded
A year ago, many developers had an instinctive negative reaction to AI-generated code. It felt sloppy, generic, over-engineered. It has softened for a few reasons.
**The output quality improved.** Modern coding agents handle multi-file refactors, respect project conventions, and produce code that reads like it was written by a competent human. Repository-level tools like Cursor and Claude Code understand context across entire codebases, not just individual files.
**Developers got better at prompting.** As I wrote in [LLMs are smart enough, humans suck](https://www.notion.so/31b0023f0e83802694afee2206669a45), the bottleneck was never the model. It was us. The Carnegie Mellon research on requirement-driven prompting showed that the single biggest improvement in AI output quality comes from humans learning to specify what they actually want. Developers who treat prompting as a skill, not a shortcut, get dramatically better results.
**The economic pressure won.** When [intelligence is a commodity](https://www.notion.so/31b0023f0e838018b963d853ae08aff5) and frontier AI models cost fractions of a cent per output, organizations cannot justify paying developers to write boilerplate by hand. The math stopped working. AI-generated code is expected now.
**Tooling caught up.** AI code review platforms like CodeRabbit, Qodo, and Greptile now provide context-aware analysis of pull requests. AI reviewing AI-generated code sounds circular, but it works: automated reviewers catch style violations, security issues, and best practice violations that humans might miss in a 10,000-line diff.
## The new skill: reading code you didn't write
The identity of a software developer is changing. Business Insider recently reported on what they called an "identity crisis" among coders, as engineering roles evolve from building software to overseeing AI agents that build it. The work becomes "much simpler" in some ways, yet less satisfying. Researchers at the University of Porto found that developers who entered the field because they wanted to *build things* are struggling as the role shifts toward supervision and review.
That is uncomfortable, but not entirely new. Senior engineers have always spent more time reading code than writing it. The difference now is that *everyone* needs to develop that skill, including developers who are early in their careers and may never have the deep, hands-on coding experience that made previous generations effective reviewers.
In a randomized controlled trial, they found that developers who used AI assistance learned new skills faster but were less likely to deeply understand the code they had written. The productivity gain was real, but so was the comprehension gap. AI makes you faster at producing code and potentially worse at understanding it.
The MIT Technology Review echoed this concern, noting that one of the most pernicious side effects of AI tools may be a shrinking pool of people capable of understanding and maintaining code. A Stanford study found that employment among software developers aged 22 to 25 fell nearly 20% between 2022 and 2025. Fewer junior developers entering the pipeline means fewer people developing the deep skills needed to review the AI-generated code that now dominates production systems.
## What matters now
The developers who will do well are the ones who can *read* a 5,000-line pull request and identify the three decisions that will cause problems six months from now.
That takes a different kind of expertise: architectural judgment, security intuition, and a deep understanding of how systems behave under real-world conditions, not syntax mastery or framework knowledge, which AI handles well. It requires the ability to ask "why was this decision made?" about code that was generated in seconds and has no decision trail to inspect.
Some practical shifts are emerging:
**Smaller, more frequent reviews.** Instead of letting AI generate massive changesets, teams are learning to break AI-assisted work into smaller, reviewable chunks. The same commit-early, commit-often discipline that served version control well now serves AI-assisted workflows.
**Mandatory decision documentation.** If the AI made an architectural choice, the developer who prompted it needs to document *why* that approach was chosen over alternatives. The prompt history becomes part of the project record.
**AI-assisted review of AI-generated code.** Tools like CodeRabbit and Qodo scan pull requests for patterns that human reviewers might miss, especially in large diffs. It doesn't replace human judgment, but it works as a first pass.
**Intentional skill preservation.** Some organizations are experimenting with "AI-free" coding periods, not because they are anti-AI, but because they recognize that the ability to write and reason about code manually is a muscle that atrophies without use.
## Where this is going
We are in an awkward transition. AI writes most of the code, but humans are still responsible for everything that code does. The tools for bridging that gap, for helping humans understand and trust AI-generated systems, are still immature.
As I discussed in [What is ubiquitous AI](https://www.notion.so/32ca054d4cd14270895614709b76901e), intelligence is embedding itself into every layer of our digital environments. Code generation is one example. AI capabilities are racing ahead of our ability to govern, understand, and maintain what they produce.
The vibe coding backlash is over. The debate now is whether we can keep up with what AI writes, and keep the judgment and understanding to know the code running our systems does what we think it does.
That is a harder problem than writing code ever was, and unlike code generation, it has no shortcut.
## References
1. Complexity Science Hub, "AI is already writing almost one-third of new software code, study shows," January 2026. [techxplore.com](http://techxplore.com)
2. Stack Overflow, "2025 Developer Survey: AI Tools," 2025. [survey.stackoverflow.co](http://survey.stackoverflow.co)
3. Sonar, "State of Code 2025: 42% of Code Is Now AI-Assisted," 2025. [sonarsource.com](http://sonarsource.com)
4. Gergely Orosz, "When AI writes almost all code, what happens to software engineering?" The Pragmatic Engineer, January 2026. [newsletter.pragmaticengineer.com](http://newsletter.pragmaticengineer.com)
5. METR, "Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity," 2025. [metr.org](http://metr.org)
6. Addy Osmani, "My LLM coding workflow going into 2026," Medium, 2025. [medium.com](http://medium.com)
7. Anthropic Research, "How AI assistance impacts the formation of coding skills," 2025. [anthropic.com](http://anthropic.com)
8. MIT Technology Review, "AI coding is now everywhere. But not everyone is convinced," December 2025. [technologyreview.com](http://technologyreview.com)
9. Business Insider, "AI is creating an identity crisis for coders," March 2026. [businessinsider.com](http://businessinsider.com)
10. Stanford Digital Economy Lab, "Canaries in the Coal Mine: Employment effects of AI on software developers," 2025. [digitaleconomy.stanford.edu](http://digitaleconomy.stanford.edu)
11. Ben Tossell, "EOY 2026, 80% of our code will be AI generated," Reddit r/cscareerquestions discussion, 2025. [reddit.com](http://reddit.com)
12. Stack Overflow Blog, "Why demand for code is infinite: How AI creates more developer jobs," February 2026. [stackoverflow.blog](http://stackoverflow.blog)
13. Greptile, "The State of AI Coding 2025," 2025. [greptile.com](http://greptile.com)
