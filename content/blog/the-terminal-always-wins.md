---
title: "The terminal always wins"
date: "2026-03-22"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

Every few years, someone declares the terminal dead. A slicker GUI arrives, a friendlier IDE ships, a web-based editor promises to make the command line obsolete. And every few years, the terminal shrugs it off and comes back stronger. Now the most advanced AI tools in software development run in the oldest interface paradigm we have.
AI coding agents prefer the terminal, which suggests it was never the legacy holdover people made it out to be.
## The pattern that keeps repeating
The terminal has survived every attempt to replace it. In the 1980s, graphical user interfaces were supposed to render the command line irrelevant. Macintosh and Windows made computing visual, and the assumption was that nobody would voluntarily type commands when they could point and click.
Then IDEs tried to absorb everything. Visual Studio, Eclipse, and later IntelliJ promised a world where you'd never need to leave the editor. Debugging, version control, deployment, all wrapped in panels and toolbars. The terminal became a small, tucked-away tab at the bottom of the screen.
Web-based editors took their shot next. Cloud9, Gitpod, and GitHub Codespaces pitched a future where development happened entirely in the browser. No local setup, no terminal emulator, no fuss.
Each wave added real value. GUIs made computing accessible to billions. IDEs improved developer productivity. Cloud editors solved real pain points around environment setup. But none of them killed the terminal. The command line kept quietly running underneath everything, because every abstraction layer eventually needed it.
## Why AI agents chose the command line
Between February and September 2025, every major AI lab released a command-line coding agent. Anthropic shipped Claude Code. Google launched Gemini CLI. OpenAI released Codex CLI. The open-source community followed with tools like Aider and OpenCode. Even Cursor, a company that built its entire business around being a visual AI-native IDE, added a CLI mode.
When an IDE company adds a terminal-first option, that says something.
These companies have different cultures, technical stacks and priorities, and they independently arrived at the same conclusion. The reasons come down to a few properties the command line has always had.
### Text is what models speak
Large language models think in text. Every GUI interaction, every button click, every drag-and-drop, has to be translated into something a model can process. The terminal skips that translation entirely. When you describe what you want to an AI agent, that description is already in the format the model works best with. Natural language flows into text commands without friction.
That is an architectural advantage. The terminal is the one interface where human intent and machine comprehension share the same medium.
### Composability
The Unix philosophy, established over fifty years ago, suits AI agents well. Programs should do one thing well. The output of every program can become input to another. Text streams are the universal interface.
An AI agent in a terminal can pipe outputs between tools, chain utilities together, and leverage decades of battle-tested commands like `grep`, `awk`, `sed`, `git`, and `curl` without reinventing any of them. This composability is hard to achieve through GUI-based toolchains, where each integration is a separate island connected by custom APIs.
When Claude Code needs to search a codebase, run tests, check git history, and then make an edit, it's stringing together the same commands developers have used for decades. The terminal gives it that toolkit for free.
### The whole stack is accessible
As Warp founder Zach Lloyd put it, "The terminal occupies a very low level in the developer stack, so it's the most versatile place to be running agents." A shell agent has direct access to the entire system: file operations, process management, network calls, package installation, container orchestration, cloud deployment. The terminal doesn't limit which operations are possible.
IDE-based agents, by contrast, work within the boundaries their extension APIs define. They can do a lot, but there's a ceiling. The terminal has none.
### Scriptability makes agents real tools
The same CLI agent you use interactively can be embedded into scripts, pipelines, and automations. Pass a prompt as a command-line argument, get structured output back. Your coding agent becomes another composable utility in your toolchain, not a separate application requiring human interaction.
This is why CLI agents slot naturally into CI/CD pipelines, pre-commit hooks, and batch processing workflows. They're another Unix tool.
## The IDE is becoming a wrapper
The IDE is increasingly a thin wrapper around terminal commands, not the other way around. Cursor runs terminal commands under the hood. VS Code's Copilot agent mode shells out to the command line for anything beyond code completion. JetBrains' AI assistant delegates to CLI tools for builds, tests, and deployments.
The visual interface is still there, and it still has value for things like visual diffing, code navigation, and design work. But the engine room is the terminal. The IDE is the dashboard. And when AI agents need to get serious work done, they drop down to the shell.
This inversion has been building for years. The rise of Docker meant developers spent more time in terminals managing containers. Infrastructure-as-code tools like Terraform and Pulumi are CLI-first. Even frontend development, once the most GUI-friendly corner of the profession, now runs through npm scripts and build pipelines.
AI agents accelerated a trend that already existed.
## Text in, text out
The most capable AI interfaces are converging on one model: text in, text out.
ChatGPT is a text interface. Claude is a text interface. Every major AI agent framework, whether it's LangChain, CrewAI, or Anthropic's own tools, communicates through text. The Model Context Protocol (MCP), which is rapidly becoming the standard for connecting AI agents to external tools, is a text-based protocol.
Text is information-dense, unambiguous, and composable. It's the format that both humans and machines can work with most efficiently. And the terminal is the original text-in, text-out interface. It's been waiting for this moment for fifty years.
We spent decades building increasingly sophisticated visual interfaces to make computing more accessible. And now the most advanced AI systems are pulling us back to the simplest interface of all.
## The transparency argument
The terminal also gives you transparency. When an AI agent has the ability to modify files, run commands, and install packages, you need visibility into what it's doing. Terminal output provides that naturally. Every command appears on screen. Every operation leaves a trace. You can watch the agent work in real time, seeing it search for files, read code, make edits, run tests.
IDE copilots often hide this process behind polished UI. Suggestions appear. Code materializes. You might see a diff, but you don't see the reasoning or the sequence of operations that produced it. The AI's decision-making stays behind the curtain.
When AI has real agency over your codebase, terminal verbosity is a feature, not a bug. The transparency is built into the medium.
## GUIs still have their place
Graphical interfaces are not going away.
Visual interfaces remain superior for tasks that involve spatial reasoning: design work, data visualization, complex debugging with breakpoints and call stacks, collaborative editing where you need to see who's working where. The human brain processes visual information differently from text, and there are entire categories of work where seeing a layout, a chart, or a diagram is irreplaceable.
The balance of power is shifting, though. For the growing category of work where AI agents are the primary actors, the terminal is the natural home. For the work that remains fundamentally human and visual, GUIs will continue to thrive.
The two interfaces are becoming complementary in a new way. The GUI is where humans think. The terminal is where agents work.
## For developers
If you've been treating the terminal as a secondary tool, an afterthought behind your IDE, this is a good time to reconsider.
Developers who are fluent in the command line have a natural advantage in the AI era. The reason is that the AI agent ecosystem is being built around text-based interfaces. Understanding shell scripting, Unix pipes, and CLI tool chains means understanding the environment where AI does its best work.
The most productive developers will be the ones who know when each tool shines and move between them. If you had to bet on which interface matters more over the next decade, I'd pick the terminal.
## References
1. David Eastman, "AI Coding Tools in 2025: Welcome to the Agentic CLI Era," The New Stack, December 2025, [https://thenewstack.io/ai-coding-tools-in-2025-welcome-to-the-agentic-cli-era/](https://thenewstack.io/ai-coding-tools-in-2025-welcome-to-the-agentic-cli-era/)
2. John Pospos, "The Terminal Renaissance in the Age of AI Coding Agents," Medium, December 2025, [https://medium.com/@jrpospos/the-terminal-renaissance-in-the-age-of-ai-coding-agents-4825422ed0ce](https://medium.com/@jrpospos/the-terminal-renaissance-in-the-age-of-ai-coding-agents-4825422ed0ce)
3. Lior Drihem, "The Terminal Strikes Back: AI Coding Assistants Make a CLI Comeback," Prompt Security, June 2025, [https://www.prompt.security/blog/ai-coding-assistants-make-a-cli-comeback](https://www.prompt.security/blog/ai-coding-assistants-make-a-cli-comeback)
4. Deepak Gupta, "How AI is Revolutionizing Command Line Interface (CLI) in 2025," [https://guptadeepak.com/the-command-line-revolution-how-ai-is-transforming-cli-for-everyone/](https://guptadeepak.com/the-command-line-revolution-how-ai-is-transforming-cli-for-everyone/)
5. "Building Effective AI Coding Agents for the Terminal: Scaffolding, Harness, Context Engineering, and Lessons Learned," arXiv:2603.05344, 2026, [https://arxiv.org/abs/2603.05344](https://arxiv.org/abs/2603.05344)
6. "Claude Code overview," Anthropic, [https://code.claude.com/docs/en/overview](https://code.claude.com/docs/en/overview)
7. "Aider: AI Pair Programming in Your Terminal," [https://aider.chat/](https://aider.chat/)
