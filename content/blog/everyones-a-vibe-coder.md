---
title: "Everyone’s a vibe coder"
date: "2026-03-25T13:33:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
pinned: true
---

Just over a year ago, Andrej Karpathy fired off what he called a "shower thoughts throwaway tweet" that changed how the whole tech industry talks about writing software. He coined "vibe coding": fully give in to the vibes, embrace the exponentials, and forget the code even exists. He was using Cursor Composer with Claude Sonnet, talking to it by voice through SuperWhisper, hitting "Accept All" without reading diffs, and pasting error messages in with no comment. When a bug wouldn't go away, he'd ask for random changes until it did.
People were skeptical. It sounded reckless, even irresponsible. Karpathy wasn't wrong, though. He just put a name on something that was already happening. A year later, vibe coding isn't a fringe experiment. It's the water we all swim in.
## The shift
The real turning point was Claude Code, not the tweet.
When Anthropic released Claude Code in mid-2025, something clicked. It was built around delegation. You didn't pair with it, you assigned it tasks. You described what you wanted and it went off and built it. It could reason across files, hold project context, run commands, and iterate on its own work.
Cursor, which had owned AI coding, suddenly felt like a different category. Cursor is control-first, an accelerator for developers who already know what they're building. Claude Code is a delegator. You tell it what to do and it does it. Both are useful, but they're very different relationships with code.
Then OpenAI's Codex pushed it further. Codex is a cloud agent that runs parallel tasks, each in its own sandbox, all working on your repository at once. Temporal, Superhuman and Kodiak Robotics started using it in production as a core part of their engineering pipeline, not as an experiment.
It all converged fast. By late 2025, Karpathy himself wrote: "I've never felt this much behind as a programmer. The profession is being dramatically refactored as the bits contributed by the programmer are increasingly sparse." That post got over 22,000 likes and 3.6 million views. It hit because every developer felt the same.
## The code review question
If agents write the code, who reviews it?
Code review used to be one of the most important quality gates in software. A human reads the diff, understands why each change was made, checks edge cases and approves it. When an AI agent produces a 2,000-line pull request, or a 10,000-line one, can any human review it with the same care?
No. And the industry knows it.
That's why CodeRabbit and Graphite blew up. CodeRabbit runs automated AI code reviews across platforms and catches patterns, logic bugs and best-practice violations. Graphite built a whole platform around stacked pull requests with AI review built in. Greptile indexes your entire codebase to catch deep, context-dependent bugs that shallow reviews miss.
CodeRabbit's own research turned up an uncomfortable number: AI-generated code has 1.7x more issues and bugs than human-written code. The speed is there. Quality is lagging. Their line for 2026 says a lot: if 2025 was the year of speed, 2026 will be the year of quality.
So now AI writes the code, AI reviews the code, and humans mostly route work between the two.
## From vibe coding to agentic engineering
Karpathy saw the gap too. In February 2026, exactly a year after the original tweet, he posted a retrospective. He admitted vibe coding had taken on a life of its own, and he wanted to separate casual AI-assisted hacking from professional AI-assisted development.
His new term: agentic engineering.
Vibe coding is prompting an AI, getting code back and tweaking until it works. Agentic engineering is designing systems and workflows where AI agents are first-class contributors, with context, validation loops, structured repositories and human oversight.
In Karpathy's words: "Agentic, because the new default is that you are not writing the code directly 99% of the time. You are orchestrating agents who do and acting as oversight. Engineering, to emphasize that there is an art and science and expertise to it."
The skill didn't disappear. It changed shape. Nobody values you for writing a tight for-loop anymore. You're valued for breaking down problems, giving agents the right context, checking their output, and keeping a system architecturally coherent when no single person fully understands it.

```mermaid
timeline
  title From vibe coding to agentic engineering
  Feb 2025 : Karpathy coins "vibe coding"
  Mid 2025 : Claude Code released
  Late 2025 : "Never felt this much behind" post
  2025 : Collins Word of the Year
  Feb 2026 : Karpathy proposes "agentic engineering"
```

## Does the code even matter anymore?
I keep coming back to this. If agents write the code, review the code and will maintain the code, does the quality of that code actually matter?
The case for clean code was always about human maintainability. We wrote readable code because other people would need to understand, extend and debug it. We kept technical debt down because future developers would pay for it.
What if the future developers are agents too?
If an AI can refactor a messy codebase as easily as it writes one, the math changes. Technical debt stops being a long-term liability and becomes a short-term tradeoff you can fix on demand. Code becomes disposable in a way it never was.
I don't think we're there yet. CodeRabbit's quality data says we're still in the "fast but fragile" phase. Agents are good enough to build quickly but not reliable enough to maintain complex systems without human judgment in the loop. The gap is closing fast, but it hasn't closed.
## The IDE is disappearing
The traditional IDE, where developers stare at code all day, is losing its central role.
Cursor was probably first to try a chat-first interface where you work with your codebase without looking at raw code. Claude Code went CLI-first and runs entirely in your terminal. Codex went fully cloud-native in remote sandboxes. The interface between developer and code is becoming a conversation instead of a screen of text.
For decades, programming meant reading and writing text files in a specialized editor, with syntax highlighting, code folding and breakpoints as the tools of the trade. Now the main tool is increasingly a chat window where you describe what you want and review what comes back.
Cursor's leadership has said as much. According to Forbes, its priority is now building a model that can compete with Claude Code's autonomous capabilities, moving away from making a better editor for humans who code alongside AI.
## Everyone's a vibe coder now
The skeptics from a year ago have mostly gone quiet. They weren't wrong about the risks, but the momentum is impossible to argue with. Vibe coding went from a joke to a workflow to Collins English Dictionary's Word of the Year for 2025.
Developers who swore they'd never accept code they didn't understand now run several agents in parallel, merge PRs they've barely looked at, and ship faster than ever. The review tools meant to be the last line of defense run on AI. The IDE is turning into a chat window. The codebase is becoming something agents maintain for other agents.
Can it last? Maybe. The quality gap is real, and 2025 saw a record number of incidents caused by AI-generated code. But the tooling is moving as fast as the problems. AI review tools keep improving. Testing frameworks are being rebuilt for agentic workflows. The developers doing well aren't fighting it. They're learning to orchestrate it.
Karpathy going from vibe coding to agentic engineering says it all. The vibes are staying, they're just getting professionalized. Whether you're a senior engineer running a fleet of agents or a non-technical founder building your first product in plain English, you're a vibe coder now.
What's left to decide is whether you do it with engineering discipline or just vibes.
## References
1. [Andrej Karpathy's original "vibe coding" tweet, February 2025](https://x.com/karpathy/status/1886192184808149383)
2. [Vibe coding, Wikipedia](https://en.wikipedia.org/wiki/Vibe_coding)
3. [Karpathy's "agentic engineering" retrospective, February 2026](https://x.com/karpathy/status/2019137879310836075)
4. ["Vibe coding is passé," The New Stack, February 2026](https://thenewstack.io/vibe-coding-is-passe/)
5. ["AI Agents Wrote 80% of Karpathy's Code," Forbes, March 2026](https://www.forbes.com/sites/josipamajic/2026/03/22/ai-agents-wrote-80-of-karpathys-code-junior-developers-are-paying-the-price/)
6. ["The guy who coined vibe coding says AI is making programming unrecognizable," Business Insider, February 2026](https://www.businessinsider.com/andrej-karpathy-programming-unrecognizable-ai-2026-2)
7. ["2025 was the year of AI speed, 2026 will be the year of AI quality," CodeRabbit](https://www.coderabbit.ai/blog/2025-was-the-year-of-ai-speed-2026-will-be-the-year-of-ai-quality)
8. [Claude Code overview, Anthropic](https://code.claude.com/docs/en/overview)
9. [OpenAI Codex product page](https://openai.com/codex/)
10. ["Inside OpenAI's fast-growing Codex," Fast Company](https://www.fastcompany.com/91498841/openai-codex-growing-fast-agentic-engineering)
11. ["The future of Cursor is becoming Claude Code," Cursor Community Forum, March 2026](https://forum.cursor.com/t/the-future-of-cursor-is-becoming-claude-code/155326)
12. [Karpathy's 2025 LLM Year in Review](https://karpathy.bearblog.dev/year-in-review-2025/)
