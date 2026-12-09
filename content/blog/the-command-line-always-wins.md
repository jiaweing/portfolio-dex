---
title: "The command line always wins"
date: "2026-04-24"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: ["CLI","Agents","LLMs","OpenAI","Anthropic","Claude","Google","Open Source","Coding","IDE","DevTools"]
---

The latest Thoughtworks Technology Radar flagged older, established practices are persisting and re-emerging. Specifically, they noted "a resurgence of the command line" as agentic tools bring developers back to the terminal as a primary interface. After years of abstracting the terminal away in the name of usability, the most advanced AI systems in 2026 are being operated through the oldest interface paradigm in computing.
This isn't nostalgia. It's convergence.
## The GUI was supposed to win
For decades, the trajectory seemed obvious. Powerful tools needed elaborate interfaces. More capabilities meant more buttons, more menus, more visual scaffolding. IDEs sprouted panels for debugging, refactoring, version control, testing. Each new feature demanded screen real estate. The logic was intuitive: human cognition needs help managing complexity, and visual interfaces offload that burden onto the screen.
The terminal was supposed to fade into the background, a relic kept alive by sysadmins and power users. Every few years, a new wave of GUI-first tools would promise to make the command line obsolete.
It never happened. Instead, the terminal kept absorbing new capabilities. And now, in 2026, it's absorbing the most transformative technology of the decade.
## Every AI lab arrived at the same answer
Between February and September 2025, every major AI lab independently released a command-line coding agent. Anthropic launched Claude Code. OpenAI released Codex CLI. Google shipped Gemini CLI. Cursor, a company that built its entire business around being a visual AI-native IDE, added a CLI mode. GitHub launched Copilot CLI.
The open-source community followed. OpenCode emerged as a provider-agnostic alternative. Charmbracelet released Crush, bringing their signature terminal aesthetics to AI coding agents.
Cursor is the tell. When an IDE company adds a CLI mode, interfaces have shifted. These companies have different corporate cultures, different technical stacks, different strategic priorities. Yet they all converged on the same interface architecture within months.
Either they all copied each other blindly, or they independently discovered the same constraint. The numbers suggest the latter. By mid-2025, Claude Code alone had attracted over 115,000 developers processing 195 million lines of code per week. By November, it reached \$1 billion in annualized revenue. Developers weren't just trying the terminal, they were staying.
## Why text fits
For current language models, text is the native modality. Every GUI interaction requires translation: button clicks map to functions, visual states encode into data structures, spatial arrangements convert to logical operations. The terminal skips that entire translation layer. Natural language intent flows directly into text commands. When you describe what you want to an AI agent, that description is already in the format the model works best with.
Then there's composability. AI agents in a terminal can pipe outputs between tools, chain utilities together, and leverage decades of battle-tested commands without reinventing them. This composability is much harder to achieve through GUI-based toolchains where each integration is a separate island. An agent that runs a CLI command gets output to a file. The agent reads the file when it needs it. Pipes work. Loops work. Parallel execution works. Intermediate results never touch the context window.
One analysis found that MCP (the protocol that was supposed to standardize how AI agents talk to tools) imposed 45,000 tokens of overhead versus just 3,000 for CLI-based approaches doing the same task. Completion rates jumped from roughly 35% to over 90%. Anthropic's own internal research found that having models write shell scripts instead of calling MCP tools cut token usage by 98.7%.
As Warp founder Zach Lloyd put it, "The terminal occupies a very low level in the developer stack, so it's the most versatile place to be running agents." A shell agent has direct access to the entire system: file operations, process management, network calls, package installation. IDE-based agents, by contrast, work within the boundaries their extension APIs define.
## The Unix philosophy was ahead of its time
Nearly sixty years ago, Thompson and Ritchie were crafting Unix at Bell Labs. They had no idea they were building the perfect home for AI agents.
The Unix philosophy, small tools that do one thing well, connected through pipes, with text as the universal interface, maps directly onto how effective AI agents operate. An LLM is exactly the user Unix was designed for: an entity that thinks in natural language, can read documentation, reason about it, plan with it, and compose small operations into larger workflows.
As Vivek Haldar wrote, "Unix was a love letter to agents. It just took fifty years for the recipients to arrive."
A recent paper from arXiv traced the evolution from Unix's "everything is a file" principle through DevOps and Infrastructure-as-Code to autonomous software agents, arguing that file-like abstractions and code-based specifications collapse diverse resources into consistent, composable interfaces. The same architectural instincts that made Unix endure are the ones that make CLI agents work.
The CLI renaissance also ties into the broader "one agent, one job" philosophy that's emerging in AI system design. Rather than monolithic agents that try to do everything, the most effective architectures decompose tasks into focused, composable units, exactly like Unix utilities. Do one thing well, pipe it into the next thing.
## New developers
Learning the terminal is now more valuable, not less.
The traditional assumption was that simpler visual interfaces would keep democratizing technology, pushing the command line further into niche territory. Non-technical professionals are now building their own automation systems directly in terminals. At Anthropic, lawyers built phone tree systems, marketers generated hundreds of ad variations, and data scientists created complex visualizations without knowing JavaScript, all through CLI agents.
The terminal barrier dissolved because the real barrier, understanding the domain, architecting solutions, debugging edge cases, is now handled by AI, not because interfaces got easier. What remains is a simple text exchange: describe what you want, the AI executes, you see the results.
For developers entering the field in 2026, this means terminal fluency is a multiplier. Understanding how pipes work, how to navigate a filesystem, how to read command output, how shell scripting orchestrates complex workflows, these skills compound with every AI agent you use. The developer who understands the terminal has a richer vocabulary for directing AI agents than the developer who only knows how to click through menus.
## GUIs aren't going anywhere
This isn't a eulogy for graphical interfaces. GUIs remain essential for tasks where spatial reasoning matters, like design work, data visualization, and complex debugging where you need to see state across multiple dimensions simultaneously.
The Thoughtworks Radar itself isn't abandoning visual tools. Their point: teams should stop defaulting to MCP and elaborate integration layers when a CLI approach would be simpler, more reliable, and more composable. The right interface depends on the task.
The transition carries a risk. AI agents that are reliable enough to trust but not reliable enough to verify are dangerous. If we shift to CLI-based workflows where humans aren't reading every line of AI-generated code, we need that AI to be trustworthy. We're not there yet. Premature trust in terminal-based agents, combined with reduced human oversight, could lead to accumulated errors that are hard to catch.
And if two or three providers end up dominating CLI coding agents, they effectively control a critical part of the software development toolchain. That concentration risk is worth watching.
## The oldest interface
The most advanced AI systems in 2026, systems that can reason about codebases, plan multi-step refactors, and debug subtle concurrency issues, are operated through an interface paradigm from the 1970s. The terminal predates the personal computer, the web browser, the smartphone, and the touchscreen. It predates almost everything we think of as modern computing.
It keeps winning, not because developers are nostalgic but because the terminal's core properties (text as a universal interface, composability through pipes, scriptability, transparency of operations) are what AI agents need.
The GUI was built to bridge the gap between human intent and machine capability. AI bridges that same gap through natural language. When the bottleneck shifts, so does the optimal interface. The terminal didn't need to change. The world caught up to what it was always good at.
The command line wins because of composability, transparency, and text as a universal protocol. Those principles don't age.
## References
1. [Thoughtworks, "Macro trends in the tech industry, April 2026"](https://www.thoughtworks.com/en-us/insights/blog/technology-strategy/macro-trends-tech-industry-april-2026)
2. [Thoughtworks Technology Radar Vol. 34, April 2026](https://www.thoughtworks.com/en-us/radar)
3. [John Reilly Pospos, "The Terminal Renaissance in the Age of AI Coding Agents," December 2025](https://jrpospos.blog/posts/2025/12/the-terminal-renaissance-in-the-age-of-ai-coding-agents/)
4. [Vivek Haldar, "Unix Was a Love Letter to Agents"](https://vivekhaldar.com/articles/unix-love-letter-to-agents/)
5. [Deepak Babu Piskala, "From Everything-is-a-File to Files-Are-All-You-Need: How Unix Philosophy Informs the Design of Agentic AI Systems," arXiv, January 2026](https://arxiv.org/abs/2601.11672)
6. [TechCrunch, "AI coding tools are shifting to a surprising place: The terminal," July 2025](https://techcrunch.com/2025/07/15/ai-coding-tools-are-shifting-to-a-surprising-place-the-terminal/)
7. [Cobus Greyling, "Replace MCP With CLI, The Best AI Agent Interface Already Exists"](https://cobusgreyling.medium.com/replace-mcp-with-cli-the-best-ai-agent-interface-already-exists-bcbb8094cff8)
8. [Vinay Bhaskarla, "Why Command Line Interfaces Are the Secret Sauce for AI Agents," February 2026](https://medium.com/@vinayanand2/why-command-line-interfaces-are-the-secret-sauce-for-ai-agents-305eeae0d85d)
9. [Anthropic, "How Anthropic teams use Claude Code"](https://www.anthropic.com/news/how-anthropic-teams-use-claude-code)
