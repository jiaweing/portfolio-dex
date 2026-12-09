---
title: "IDEs are dying"
date: "2026-04-23T17:37:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: ["Agents","IDE","DevTools","Coding","LLMs","OpenAI","Anthropic","Claude","Prompt Engineering","Vibe Coding"]
---

A few months ago Steve Yegge declared 2026 "the year the IDE died." Bold claim, but it doesn't feel wrong. Between Claude Code, OpenAI Codex, Cursor's background agents, and a growing pile of CLI coding tools, the way we write software is changing fast. A new abstraction layer is forming right in front of us, and for the first time the interface is a conversation instead of a text editor.
I'm not fully sold, though. I still use an IDE. I still want to see the code. And I think the story is more complicated than "IDEs are dead."
## The abstraction argument
Every big leap in programming has been an abstraction. Assembly abstracted machine code. C abstracted assembly. Python abstracted memory management and low-level control flow. Each layer traded control for speed, and every time, purists said the new layer would produce worse software.
AI coding agents are the next step. Instead of writing Python, you describe what you want in English and an agent writes the Python. Andrej Karpathy called English "the hottest new programming language." The O'Reilly team described it as moving from precisely specified languages with small vocabularies to natural language with a huge vocabulary, flexible syntax, and lots of ambiguity. Same pattern as before, one level higher.
This time, though, the abstraction hides the code itself, not just the implementation details. When Claude Code or Codex builds a feature, you might never open the file it changed. You describe intent, the agent executes, you check the result. The editor drops out of the loop.
## Haven't we seen this before?
Yes. The no-code movement made the exact same promise. Bubble, Webflow, and Retool said you'd never need to write code again. Visual abstractions, drag-and-drop builders, software development for everyone.
For a while it worked. For simple apps, internal tools, and MVPs, no-code delivered. Then everyone hit the same wall. The moment you needed something the platform didn't anticipate, you were stuck. ThoughtWorks called it "the 10% trap": 90% of what you need is easy, and the last 10% is either impossible or means hacking around the platform. You ended up learning proprietary internals instead of skills you could take elsewhere.
AI coding agents feel different because the output is real code. You're not locked into a visual builder. The agent writes the same Python, TypeScript, or Rust a human would. If it gets something wrong, you open the file and fix it. The escape hatch is always there.
But in practice, is using these agents that different from no-code? When you prompt an agent and accept the output without reading it, you're trusting an abstraction you don't fully control. The failure mode is context, not platform limits. The agent doesn't know your codebase's five years of evolved patterns, your custom middleware, or your domain conventions. One developer who tested AI tools on a real 800k-line production codebase said the results were very different from what the YouTube demos suggest.
## The orchestration problem
Now the practical part. Even if you buy the vision of agents replacing manual coding, the tooling isn't there yet.
I've tried most of it. Claude Code's built-in orchestration is limited. Codex runs tasks in the cloud but the feedback loop is slow. T3 Code is sluggish. OpenCode's desktop app has the same speed problems. Managing multiple agents across a real project is still rough.
The closest thing I've found to a usable orchestrator is Vibe Kanban. It treats AI coding agents like a team you manage on a kanban board, with each task in its own git worktree so parallel work stays separate until you decide what to merge. The idea is right: plan work, dispatch it to agents, review the output, merge what's good.
Even Vibe Kanban has friction. Worktrees are on by default with no way to turn them off, which adds overhead for simple changes. If you just want to fix a typo or tweak a config value, spinning up an isolated worktree is overkill. The tool assumes every task is a feature branch, but real development is full of small, fast changes that don't need that isolation.
That's the real gap. The individual agents are improving fast, but the layer above them, the thing that coordinates multiple agents on a real project, is still immature.
## Why I still use an IDE
I know this makes me sound like the assembly programmer who refused to use C. But there's a practical reason my IDE stays open: agents get stuck.
Usually not on the hard problems. On simple things. A mismatched import. A type error that's obvious once you see the file. A loop that's clearly wrong if you read it. When that happens I want to jump in, fix it, and move on. I don't want to spend three prompts explaining to an agent something I could fix in ten seconds with a keyboard shortcut.
Steve Yegge has talked about this too. He described "the Dracula effect": vibe coding at full speed is physically draining, and he argued employers shouldn't expect more than three hours of AI-augmented work from engineers a day. Managing agents, reviewing their output, and correcting them when they drift takes real mental effort.
Then there's understanding. When I read code, I build a mental model of the system. That model is how I make good architecture calls, catch subtle bugs, and know when the agent is wrong. If I never read the code, the model fades, and I end up depending on the agent's understanding, which is only as good as its context window.
## The real shift isn't about IDEs
"IDEs are dying" misses the point. What's changing is how much time developers spend writing code versus directing it.
The developers getting the most out of AI in 2026 aren't picking between IDEs and agents. They use both. Cursor for the 80% of work that's active coding, iteration, and exploration. Codex for the 20% that's parallel tasks, automated workflows, and background jobs. The tools complement each other more than they compete.
The IDE is moving from the centre of the workflow to one tool among many. You'll still open VS Code or Neovim or whatever you like. You'll just spend less time there and more time in a terminal running agents, reviewing the PRs they open, and planning the next batch of tasks.
That's a big change, but it's a new layer on top of the IDE, not its death.
## What comes next
You can see where this is going. Agents will get better at holding context across large codebases. Orchestration tools will mature. The loop between "describe what you want" and "get working code" will get tighter.
The transition won't be clean. We're in the awkward middle, where the tools are good enough to change habits but not good enough to fully replace the old workflow. The developers who do well will work at both levels: prompt an agent well, and drop into the code when the agent falls short.
The IDE isn't dead. It's no longer the whole story, and I think that's the most interesting thing happening in software development right now.
## References
1. Steve Yegge and Gene Kim, "2026: The Year the IDE Died" (AI Engineer Conference talk), [YouTube](https://www.youtube.com/watch?v=7Dtu2bilcFs)
2. Steve Yegge, "The Future of Coding Agents," [Medium](https://steve-yegge.medium.com/the-future-of-coding-agents-e9451a84207c)
3. Gergely Orosz, "From IDEs to AI Agents with Steve Yegge," [The Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/from-ides-to-ai-agents-with-steve)
4. O'Reilly, "The Abstractions, They Are A-Changing," [O'Reilly Radar](https://www.oreilly.com/radar/the-abstractions-they-are-a-changing/)
5. ThoughtWorks, "Low-code/no-code platforms: The 10% trap and the limits of abstractions," [ThoughtWorks](https://www.thoughtworks.com/en-au/insights/podcasts/technology-podcasts/low-code-no-code-platforms-ten_percent-trap-limits-abstractions)
6. Coder, "Is the IDE Dead? The Rise of Agentic AI in Software Development," [Coder Blog](https://coder.com/blog/is-the-ide-dead-the-rise-of-agentic-ai-in-software-development)
7. WaveSpeed AI, "Cursor vs Codex: IDE Copilot vs Cloud Agent," [WaveSpeed AI Blog](https://wavespeed.ai/blog/posts/cursor-vs-codex-comparison-2026/)
8. Vibe Kanban, [vibekanban.com](http://vibekanban.com)
9. Dino Esposito, "English will become the most popular development language in 6 years," [blog.almaer.com](http://blog.almaer.com)
