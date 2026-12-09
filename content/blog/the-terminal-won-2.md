---
title: "The terminal won"
date: "2026-04-05"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

Two years ago, if you told a room of developers that the most important interface in software would be a blinking cursor on a black screen, most of them would have laughed. We spent decades building richer, more visual, more mouse-friendly dev environments. Syntax highlighting, inline previews, drag-and-drop UI builders. The direction was obvious: more GUI, less terminal.
Then AI agents showed up, and the terminal won.
Won, past tense. The data is in, the tools have shipped, and the developers shipping fastest are doing it from a prompt, not a palette.
## The scoreboard
Claude Code went from zero to the most-used AI coding tool in eight months. The Pragmatic Engineer's 2026 developer survey found it overtook both GitHub Copilot and Cursor, and 75% of respondents now use AI for at least half their engineering work. Staff-plus engineers, the ones companies pay the most to keep, are the heaviest agent users at 63.5%.
OpenAI's Codex CLI, Google's Gemini CLI, Aider, Goose, Cline. The list of terminal-first AI coding tools keeps growing. Tembo's 2026 comparison covered 15 CLI agents. Pinggy's top five roundup didn't even bother including an IDE-based tool. The center of gravity has moved, and it has stopped moving.
Developer tools aren't the only ones going terminal. Google shipped a CLI for all of Google Workspace, covering Drive, Gmail, Calendar, Sheets, Docs and more, with built-in AI agent skills. If you want AI agents to use your service, give them a CLI.
## Why the terminal was always the right interface
The reason is almost embarrassingly simple. Large language models think in text. They generate text, consume text and reason about text. The terminal is a purely text environment where stdout from one program flows straight into stdin for another.
An IDE is a visual environment with tabs, scroll positions, unsaved buffers and a pile of UI state. An AI agent driving a GUI is like writing a letter in oven mitts. It works, technically, but you're fighting the medium.
In the terminal there's no ambiguity. A file is on disk or it isn't. A test passes or it fails. Exit code 0 means success, anything else means failure. The agent reads stderr, works out what broke, plans a fix and tries again, without a human touching anything.

```mermaid
flowchart LR
  A["Agent runs command"] --> B{"Exit code 0?"}
  B -- Yes --> C["Done"]
  B -- No --> D["Read stderr"]
  D --> E["Plan a fix"]
  E --> A
```

That's why the terminal is structurally better for AI-driven development. Not nostalgia, not aesthetics. Text in, text out is the native language of the models doing the work.
## The new stack is absurdly simple
The dominant AI coding setup in 2026 looks roughly like this: a terminal multiplexer, a CLI agent, git and shell scripts. That's it.
Developers report running several CLI agents in parallel on different branches, each on its own feature. One refactors auth, another writes tests, a third updates docs. The developer reviews diffs, approves commits and moves on.
The old stack needed an IDE with dozens of extensions, config files for each tool, and regular maintenance when something broke. The new stack needs a terminal and an API key.
Warp, the GPU-accelerated terminal written in Rust, reportedly ships over 50% of its own PRs with its built-in AI agent. The Claude Code team writes around 95% of its code through Claude Code. Boris Cherny, the project lead, says 100% of his personal contributions over recent months were written through the tool. Not assisted by it. Written through it.
In practice the loop is: you describe what you want, the agent does it, you review the result.
## Vibe coding found its natural home
Andrej Karpathy coined "vibe coding" in early 2025 for writing software by describing intent in natural language and letting AI handle the implementation. You focus on the vibe of what you're building, not the syntax.
The terminal turned out to be where this actually works. No buttons, no menus, no dropdowns. Just a prompt where you say what you want. The agent reads your codebase, writes changes, runs tests and iterates until the task is done.
In a GUI, vibe coding feels like dictating to someone while they fumble through a control panel. In a terminal it feels like a conversation. You say what you want. It happens. You say what to fix. It's fixed.
The simplicity is the feature. Once your main interaction with a coding tool moves from "type code in an editor" to "describe what you want and review the output", all the graphical chrome is overhead.
## The counterpoint is real, and shrinking
VS Code with Copilot is still the most common setup for most developers. The Stack Overflow 2025 Developer Survey found 52% of developers either don't use AI agents or stick to simpler AI tools. Enterprise procurement, not personal preference, often picks the tool, and large companies (10,000+ employees) still favour Copilot at 56%.
Visual debugging is still better in an IDE. Breakpoints, inspecting variables, stepping through execution: these are visual activities. File navigation at scale, extensions, onboarding junior developers. IDEs still have real advantages in all of these.
But the trend line is obvious. Nine months between surveys, Cursor grew 35% while Claude Code went from nonexistent to number one. OpenAI's Codex, which didn't exist during the previous survey, already has 60% of Cursor's usage. The momentum all points one way.
The IDE vendors see it too. VS Code has been aggressively adding agent features. JetBrains is building AI features. These feel defensive, bolting AI onto an interface built for a different workflow. The most capable AI experiences aren't being added to IDEs. They're being built in terminals.
## Every AI tool has its own CLI, and that's a problem
Fragmentation is a real issue. Claude Code, Gemini CLI, Codex CLI, Aider, Goose, Cline, OpenCode, and more every month. Each has its own install, config, auth flow and quirks.
Experienced developers can manage that. For everyone else it's friction. Nobody has won the "default AI CLI" slot the way VS Code won "default IDE". Either the market consolidates around a few winners, or the Unix habit of small, composable tools keeps it spread out.
The Model Context Protocol (MCP) is one attempt at a standard, giving agents a common way to talk to external tools and services. But MCP brings its own complexity, and for a lot of tasks a simple CLI tool piped through shell commands works just as well at a fraction of the token cost.
The practical advice going around the community is simple: use the CLI if one exists, wrap an API in a script if you need a simple interface, and save MCP for complex, stateful integrations.
## The accessibility question
If the most powerful dev tools live in the terminal, does that raise or lower the barrier to entry?
The optimistic case: natural language is the most accessible interface ever made. No keyboard shortcuts to memorise, no nested menus. You describe what you want in English and the agent does the rest. A new developer who can explain what they want to build can be productive in a terminal agent faster than they could learn an IDE.
The pessimistic case: terminals are still intimidating. A blank prompt gives you no hints about what's possible. Piping, environment variables and shell config add friction before you even reach the AI part. For people who grew up on graphical tools, the terminal feels like a step backward.
Reality is somewhere in between. Tools like Warp are already closing the gap, adding syntax-highlighted editing and AI command suggestions on top of a terminal-first experience. The terminal won, and it's also getting friendlier.
## The vim wars never ended, AI just picked a side
There's a historical parallel here. The vim versus IDE argument has run for decades and never resolved. Vim users said a text-based, keyboard-driven workflow was faster and more expressive. IDE users said visual tooling, autocomplete and integrated debugging were worth the overhead.
AI didn't settle that on philosophy. It settled it in practice. The tools AI agents work best with happen to be the tools vim users always preferred: text-based, composable, scriptable and fast. The terminal didn't win the argument. It won the implementation.
The most advanced dev tools of 2026 run in an interface that dates back to the 1970s. Maybe that's not ironic at all. Maybe the Unix pioneers got something right about how humans and machines should talk: simple, composable streams of text.
The GUI made computing accessible to billions, and that still stands. But for building software with AI, the terminal is the better interface. Not because it's cooler or more hardcore. Because it's what the models need.
The terminal won. Not everyone has noticed yet. The developers shipping fastest already have.
## References
1. Gergely Orosz, "AI Tooling for Software Engineers in 2026," The Pragmatic Engineer, 2026. [Link](https://newsletter.pragmaticengineer.com/p/ai-tooling-2026)
2. Tembo, "The 2026 Guide to Coding CLI Tools: 15 AI Agents Compared," February 2026. [Link](https://tembo.io/blog/coding-cli-tools-comparison)
3. David Eastman, "AI Coding Tools in 2025: Welcome to the Agentic CLI Era," The New Stack, December 2025. [Link](https://thenewstack.io/ai-coding-tools-in-2025-welcome-to-the-agentic-cli-era/)
4. Pinggy, "Top 5 CLI Coding Agents in 2026," January 2026. [Link](https://pinggy.io/blog/top_cli_based_ai_coding_agents/)
5. Stack Overflow, "2025 Developer Survey: AI Section." [Link](https://survey.stackoverflow.co/2025/ai)
6. Maxwell Zeff, "How Claude Code Is Reshaping Software, and Anthropic," WIRED, January 2026. [Link](https://www.wired.com/story/claude-code-success-anthropic-business-model/)
7. Prompt Security, "The Terminal Strikes Back: AI Coding Assistants Make a CLI Comeback," 2025. [Link](https://www.prompt.security/blog/ai-coding-assistants-make-a-cli-comeback)
8. Chetan Dattaram Rane, "The Case for CLI-First Development in the Age of AI," Medium, February 2026. [Link](https://medium.com/@chetandattaramrane/the-case-for-cli-first-development-in-the-age-of-ai-5bdf4ef84a14)
9. Anthropic, "Claude Code Documentation." [Link](https://docs.anthropic.com/en/docs/claude-code)
10. Google, "Gemini CLI," GitHub. [Link](https://github.com/google-gemini/gemini-cli)
11. Addy Osmani, "Introducing the Google Workspace CLI," March 2026. [Link](https://x.com/addyosmani/status/2029372736267805081)
12. Model Context Protocol (MCP), "Introduction." [Link](https://modelcontextprotocol.io/introduction)
