---
title: "Clean room development"
date: "2026-04-03T17:15:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: []
---

On March 31, 2026, Anthropic accidentally shipped a source map file inside version 2.1.88 of its Claude Code npm package. The file pointed to an archive on Cloudflare R2 storage with nearly 2,000 TypeScript files and over 500,000 lines of unobfuscated source code. Security researcher Chaofan Shou spotted it and posted it publicly. Within hours, mirrors had spread across GitHub and racked up over 41,500 forks before Anthropic could respond.
What happened next was more interesting than the leak. A Korean developer named Sigrid Jin woke up at 4 AM, sat down, and ported the core architecture to Python from scratch using an AI orchestration tool. The project, claw-code, became the fastest GitHub repository in history to pass 30,000 stars. The legal theory behind it rests on an idea that has shaped the tech industry for over four decades: clean room development.
## What clean room development actually is
Clean room development, also called clean room design or the Chinese wall technique, is a way to recreate software without infringing the original's copyright. You reverse-engineer the behaviour and specifications of an existing system, then have a completely separate team build it from scratch with no access to the original source code.
It usually happens in two stages. First, an analysis team studies the original system and documents what it does: inputs, outputs, behaviours, functional requirements. A lawyer reviews that specification to make sure only functional descriptions made it through, no copyrighted expression. Then a second team, one that has never seen the original code, builds a new implementation from that specification alone.
```mermaid
flowchart LR
    A["Original system"] --> B["Analysis team documents behaviour"]
    B --> C["Lawyer reviews spec"]
    C --> D["Clean team (never saw the code)"]
    D --> E["New implementation"]
```
The legal basis is copyright law's split between ideas and expression. Copyright protects the specific way something is written, the particular arrangement of code, not the functionality or behaviour underneath. Two programs can do exactly the same thing and still be distinct works if they were written independently.
## The precedent that built an industry
The biggest use of clean room development happened in the early 1980s, and it shaped the whole personal computer industry.
When IBM released its original PC in 1981, most of the hardware was off-the-shelf parts anyone could buy. The BIOS, the firmware that started up the hardware and handled basic input/output, was IBM's proprietary code. Any company that wanted to build a compatible PC needed a BIOS that behaved exactly like IBM's, without copying IBM's code and inviting a lawsuit.
Compaq solved it with a clean room. They hired two teams: one to document every function and behaviour of the IBM BIOS, and another, with no exposure to IBM's code, to write a new BIOS from that documentation. The result was fully compatible and IBM couldn't call it copyright infringement. Compaq's portable PC, released in 1983, was the first legally produced IBM-compatible clone.
Phoenix Technologies went further. In July 1984 they announced a commercially licensable BIOS built through a clean room process. They made a point of saying the programmer who wrote it had never worked with Intel microprocessors before; he'd been a TMS9900 programmer. The separation was deliberate. The cleaner the room, the stronger the legal defence.
Then the floodgates opened. Clone makers could license the Phoenix BIOS instead of risking their own reverse engineering. PC prices dropped. Competition exploded. The cheap personal computer revolution that put a PC on every desk was built on clean room development.
Several companies that skipped the clean room, including Corona Data Systems, Eagle Computer, and Handwell Corporation, were sued by IBM for copyright infringement and forced to rewrite their implementations. The line was clear: copy the behaviour, not the code.
## Claw-code and the AI twist
Claw-code follows the same logic as the Compaq BIOS with one big difference. Instead of human teams separated by a wall, the "clean room" was an AI coding tool.
Sigrid Jin used oh-my-codex, a workflow layer on top of OpenAI's Codex, to run the rewrite. It captured the architectural patterns and structure of Claude Code's agent harness, then reimplemented them in a different language: Python instead of TypeScript. The argument is that translating to another language counts as independent expression, even if the behaviour is the same.
The project's own documentation chooses its words carefully. It calls itself a "clean-room Python rewrite that captures the structural patterns" of Claude Code, and doesn't claim to be a direct copy. Legally, that wording counts.
This is where the traditional model starts to strain. In the classic process, the implementation team knows nothing about the original code. They work from a specification only. With claw-code, the AI tool had the original TypeScript source and was asked to rewrite it in Python. Whether that's a clean room in the legal sense is unclear.
Anthropic responded aggressively, filing DMCA takedown requests that removed over 8,000 copies and adaptations from GitHub. The takedowns mostly targeted direct copies of the original TypeScript. Whether claw-code counts as a derivative work is still an open question.
## The legal gray zone
The main precedents for clean room development come from an era when humans did all the work. Sega v. Accolade, Atari v. Nintendo, and the IBM clone litigation all involved human programmers writing code from specifications. Courts accepted reverse engineering as fair use when the process actually produced independent creative expression.
AI rewrites complicate that in three ways.
First, is AI-generated code even copyrightable? Under current U.S. law, copyright requires human authorship. If Anthropic's own developers used AI to write Claude Code, as some have argued, parts of that code may not be protected in the first place. Casey Muratori, a well-known programmer, made exactly this point publicly: "According to Anthropic itself, their devs do not write any code by hand. As far as I know, AI-generated code is not copyrightable under US law."
Second, a traditional clean room works because you can show the implementation team never saw the original code. When an AI model does the rewriting, that separation is much harder to prove. The model reads the original source and produces output based on it. Whether that output is "transformative" or derivative is a question copyright law hasn't answered.
Third, speed. When a clean room took months of human effort and real money, it was a serious undertaking, and that limited how often it happened. When an AI can rewrite 500,000 lines overnight, the barrier is close to zero. A legal framework built for one reality may not make sense in the other.
The chardet incident earlier in 2026 was a preview. A maintainer used Claude to rewrite a popular open source Python library from scratch, then published it under a different, more permissive license. The original LGPL code and the AI-rewritten MIT code did the same thing. Was it a legitimate clean room effort or license laundering? The open source community fought about it loudly.
## What changes now
For companies protecting proprietary code, source exposure now carries a new kind of risk. After a leak, an AI can translate your code to another language and redistribute it before your legal team finishes their morning coffee. Anthropic's 8,000 DMCA takedowns show the scale of the containment problem, and the fact that claw-code is still up shows the limits of that approach.
For developers building on reverse-engineered or AI-rewritten code, the legal uncertainty is real. Clean room development has a strong track record when the process is followed strictly. AI-assisted rewrites blur the lines in ways no court has tested. If you build on something like claw-code, factor that in.
For the legal system, the core question is whether the idea-expression split behind clean room development still holds when AI can translate between expressions almost instantly. If copyright protects the expression, and AI can generate endless functionally equivalent expressions, that protection is worth close to nothing in practice.
Clean room development was designed for a world where reimplementation was expensive and slow. It balanced the rights of original creators against the public benefit of interoperability and competition. When AI makes reimplementation nearly free, that balance probably needs resetting.
The IBM BIOS clean room took months of careful human work. Claw-code, relying on the same legal principle, took one developer and an AI a few hours.
## References
1. "Clean-room design." Wikipedia. [https://en.wikipedia.org/wiki/Clean-room_design](https://en.wikipedia.org/wiki/Clean-room_design)
2. Olson, R. "The Claude Code leak in four charts: half a million lines, three accidents, forty tools." Dr. Randal S. Olson, April 2026. [https://www.randalolson.com/2026/04/02/claude-code-leak-four-charts/](https://www.randalolson.com/2026/04/02/claude-code-leak-four-charts/)
3. "Claude's code: Anthropic leaks source code for AI software engineering tool." The Guardian, April 2026. [https://www.theguardian.com/technology/2026/apr/01/anthropic-claudes-code-leaks-ai](https://www.theguardian.com/technology/2026/apr/01/anthropic-claudes-code-leaks-ai)
4. "Introduction." Claw Code Documentation. [https://www.mintlify.com/instructkr/claw-code/introduction](https://www.mintlify.com/instructkr/claw-code/introduction)
5. "Diving into Claude Code's Source Code Leak." Engineer's Codex. [https://read.engineerscodex.com/p/diving-into-claude-codes-source-code](https://read.engineerscodex.com/p/diving-into-claude-codes-source-code)
6. Columbus, L. "In the wake of Claude Code's source code leak, 5 actions enterprise security leaders should take now." VentureBeat, April 2026. [https://venturebeat.com/security/claude-code-512000-line-source-leak-attack-paths-audit-security-leaders](https://venturebeat.com/security/claude-code-512000-line-source-leak-attack-paths-audit-security-leaders)
7. "What Is claw-code? The Claude Code Rewrite Explained." WaveSpeed AI Blog. [https://wavespeed.ai/blog/posts/what-is-claw-code/](https://wavespeed.ai/blog/posts/what-is-claw-code/)
8. "AI can rewrite open source code, but can it rewrite the license, too?" Ars Technica. [https://arstechnica.com/ai/2026/03/ai-can-rewrite-open-source-code-but-can-it-rewrite-the-license-too/](https://arstechnica.com/ai/2026/03/ai-can-rewrite-open-source-code-but-can-it-rewrite-the-license-too/)
9. "How Clean Room Reverse Engineering Built the Modern Tech Industry." NTARI. [https://www.ntari.org/post/how-clean-room-reverse-engineering-built-the-modern-tech-industry](https://www.ntari.org/post/how-clean-room-reverse-engineering-built-the-modern-tech-industry)
10. "Claude Code Leak Exposes AI Supply Chain Threats." eSecurity Planet. [https://www.esecurityplanet.com/artificial-intelligence/claude-code-leak-exposes-ai-supply-chain-threats/](https://www.esecurityplanet.com/artificial-intelligence/claude-code-leak-exposes-ai-supply-chain-threats/)
11. "Tales from 80s Tech: How Compaq's Clone Computers Skirted IBM's IP and Gave Rise to EISA." All About Circuits. [https://www.allaboutcircuits.com/news/how-compaqs-clone-computers-skirted-ibms-patents-and-gave-rise-to-eisa/](https://www.allaboutcircuits.com/news/how-compaqs-clone-computers-skirted-ibms-patents-and-gave-rise-to-eisa/)
