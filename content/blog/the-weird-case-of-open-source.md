---
title: "The weird case of open source"
date: "2026-04-16T12:44:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Open Source","Security","Agents","LLMs","Claude","Anthropic","Microsoft","Google","Apple","Safety"]
pinned: true
---

Open source has always been around. Code has been freely available for decades, under licences that set how you can use, modify and distribute it. But AI has made shipping code so cheap that the old reasons for keeping things closed are falling apart. At the same time, AI has made open source riskier than ever.
We're in a weird spot, and I want to work through it.
## The cost of shipping code has collapsed
Building software has never been cheaper. AI coding assistants now generate 30 to 40 percent of enterprise code, according to recent industry analyses. Open source components show up in 98 percent of commercial codebases. The 2026 OSSRA report found the average number of components per application jumped 30 percent year over year, with file counts up 74 percent.
In practice, anyone can build things fast. Really fast. When Cluely, a paid AI meeting assistant, launched and took off, open source clones appeared within days. Glass, Pluely and Natively copied the core functionality for free, fully transparent, no subscription. One of the founders behind an open source alternative even called out Cluely's founder directly: "distribution isn't the moat, velocity is."
This keeps happening. If your product is just code, someone will rebuild it. So what's actually defensible?
## The moat is brand, not code
I think the moat has moved entirely to brand. The code is no longer the secret sauce.
Look at Claude Code. Anthropic kept it closed source, presumably because it was proprietary and valuable. Then on March 31, 2026, a missing `.npmignore` entry accidentally shipped 512,000 lines of unobfuscated TypeScript in an npm package. Within hours the code was mirrored, picked apart, and rewritten in Python and Rust. A clean-room rewrite hit 50,000 GitHub stars in two hours, probably the fastest-growing repository in GitHub's history.
And what was inside? Just another agent harness. Nothing revolutionary. The community's reaction was basically: "That's it?"
The benchmarks say the same. On Terminal Bench 2.0, the agent harness matters as much as the model. The Pilot harness on Claude Opus 4.6 is ranked first at 82.9 percent accuracy, while Claude Code's own harness ranks much lower. Three frameworks running identical models scored 17 issues apart on 731 problems in the same test. Performance comes from the scaffolding around the model, not secret proprietary magic, and plenty of that scaffolding is open source.
ChatGPT has more daily users than Google Gemini despite comparable model quality. OpenAI owns the "consumer AI assistant" brand. That default spot in people's heads is worth more than any codebase. Features get cloned. Interfaces get copied. The meaning, trust and identity behind a brand compound over time in a way code doesn't.
## The security equation has changed
This is where it gets complicated. AI made it trivially easy to ship and copy code. It also made it frighteningly good at breaking code.
Anthropic's Claude Mythos model, announced in April 2026, can find and exploit zero-day vulnerabilities on its own across every major operating system and web browser. The previous Claude Opus 4.6 had an exploit development success rate just over zero percent. Mythos produces a working exploit 72.4 percent of the time. It found bugs 10 to 20 years old, including a 27-year-old vulnerability in OpenBSD, an operating system famous for its security.
Anthropic chose not to release Mythos publicly. It launched Project Glasswing instead, a \$100 million defensive coalition with Microsoft, Google, Apple, AWS, CrowdStrike and others, to help critical infrastructure harden its defences before similar capabilities become widely available, which they will.
That changes the open source math a lot. If your whole codebase is public, AI-powered attackers can scan it at machine speed for every exploitable flaw. The 2026 OSSRA report found the mean number of open source vulnerabilities per codebase more than doubled, up 107 percent to an average of 581. 87 percent of audited codebases had at least one vulnerability, and 44 percent had critical-risk issues that could lead to remote code execution or major data breaches.
Separate research found 45 percent of AI-generated code contains security vulnerabilities, and AI-generated code now causes one in five breaches. Software is being created faster than most organisations can secure it.
## The trust tradeoff
So there really are two sides.
On one side, open source builds trust. When you're doing sensitive work like managing data, building AI agents, or anything near compliance, open code lets people verify exactly what it does. No black box. No hidden telemetry. No "just trust us." For companies under SOC 2 Type 2 compliance or regulations like the EU Cyber Resilience Act, that transparency is becoming a requirement, not a bonus.
The community side is real too. Open source means people can help you tune performance, find bugs, patch vulnerabilities and extend features. Thousands of developers will always outpace a closed team working alone.
On the other side, you're handing attackers a map. Every line of code is potential attack surface. With AI models that read codebases and write exploits at superhuman speed, that exposure is more dangerous than ever. The same transparency that builds trust also builds vulnerability.
## Finding the balance
I don't think there's a clean answer. But the direction is getting clearer.
For most software, especially developer tools, AI frameworks and infrastructure, the default should probably be open source. Community contribution, trust and adoption outweigh the risks, and security through obscurity was never a real strategy anyway. The Claude Code leak showed that if your code is valuable enough, it gets exposed eventually whether you like it or not.
The exceptions are narrow but they matter. Truly novel algorithms, active security mechanisms, and anything where exposure directly enables attacks on critical systems might justify staying closed. Even then, the window of competitive advantage is closing fast.
What counts now is execution speed, community, distribution and brand. The code is just the vehicle. If someone can rebuild your product in a weekend with AI, your value was never in the code.
The old rules about intellectual property and competitive advantage in software are being rewritten right now. Open source used to be a philosophy. With AI, it might be the only honest strategy left.
## References
1. Black Duck, "2026 Open Source Security and Risk Analysis Report" [https://www.blackduck.com/blog/open-source-trends-ossra-report.html](https://www.blackduck.com/blog/open-source-trends-ossra-report.html)
2. The Guardian, "Claude's code: Anthropic leaks source code for AI software engineering tool" [https://www.theguardian.com/technology/2026/apr/01/anthropic-claudes-code-leaks-ai](https://www.theguardian.com/technology/2026/apr/01/anthropic-claudes-code-leaks-ai)
3. Layer5, "The Claude Code Source Leak: 512,000 Lines, a Missing .npmignore, and the Fastest-Growing Repo in GitHub History" [https://layer5.io/blog/engineering/the-claude-code-source-leak-512000-lines-a-missing-npmignore-and-the-fastest-growing-repo-in-github-history](https://layer5.io/blog/engineering/the-claude-code-source-leak-512000-lines-a-missing-npmignore-and-the-fastest-growing-repo-in-github-history)
4. Terminal Bench 2.0 Leaderboard [https://www.tbench.ai/leaderboard/terminal-bench/2.0](https://www.tbench.ai/leaderboard/terminal-bench/2.0)
5. Codegen, "Best AI Coding Agents in 2026: Ranked and Compared" [https://codegen.com/blog/best-ai-coding-agents/](https://codegen.com/blog/best-ai-coding-agents/)
6. Anthropic, "Claude Mythos Preview System Card" [https://www.anthropic.com/claude-mythos-preview-system-card](https://www.anthropic.com/claude-mythos-preview-system-card)
7. Anthropic, "Project Glasswing: Securing critical software for the AI era" [https://www.anthropic.com/glasswing](https://www.anthropic.com/glasswing)
8. The Register, "Anthropic Mythos model can find and exploit 0-days" [https://www.theregister.com/2026/04/07/anthropic_all_your_zerodays_are_belong_to_us/](https://www.theregister.com/2026/04/07/anthropic_all_your_zerodays_are_belong_to_us/)
9. SQ Magazine, "AI Coding Security Vulnerability Statistics 2026" [https://sqmagazine.co.uk/ai-coding-security-vulnerability-statistics/](https://sqmagazine.co.uk/ai-coding-security-vulnerability-statistics/)
10. Hyperlush, "Cluely vs Glass and how Open Source Marketing = Virality" [https://hyperlush.com/cluely-vs-glass/](https://hyperlush.com/cluely-vs-glass/)
11. California Management Review, "The Coming Disruption: How Open-Source AI Will Challenge Closed-Model Giants" [https://cmr.berkeley.edu/2026/01/the-coming-disruption-how-open-source-ai-will-challenge-closed-model-giants/](https://cmr.berkeley.edu/2026/01/the-coming-disruption-how-open-source-ai-will-challenge-closed-model-giants/)
