---
title: "GPT-5.4 doesn't matter"
date: "2026-03-12"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

On March 5, OpenAI shipped GPT-5.4. The spec sheet is impressive: a 1-million-token context window in the API, native computer use that outperforms human baselines, 47% fewer tokens for equivalent tasks, and record scores across nearly every benchmark that matters. GDPval hit 83%. OSWorld-Verified jumped to 75%. SWE-Bench Pro climbed to 57.7%.
But when did a model release last change how you work?
## The benchmarks keep going up
GPT-5.4 is a real step forward. It comes in three flavors: a standard model, GPT-5.4 Thinking for everyday reasoning, and GPT-5.4 Pro for heavy workloads. The Thinking variant introduces mid-response steering, letting you adjust course while the model is still working rather than waiting for a full output and starting over.
The 1-million-token context window is a headline feature, up from roughly 400K in GPT-5.2. In theory, you can load an entire large codebase, multiple document versions, and long agent session histories into a single prompt. In practice, most users will never touch that ceiling. Context quality still degrades at extreme lengths, and billing doubles past 272K tokens in Codex.
The improvements are incremental. The gap between GPT-5.4 and GPT-5.2 is smaller than the gap between having AI in your workflow and not having it. We're in the era of diminishing returns on raw model capability.
## What wraps the model
The same week GPT-5.4 launched, OpenAI also shipped ChatGPT for Excel, an add-in that embeds the model directly into spreadsheets. You describe what you need in plain English, and it builds formatted workbooks with formulas, runs scenario analyses, and explains how existing models work. It integrates with financial data providers like FactSet, Moody's, MSCI, and Third Bridge, pulling market data into the same interface where you're doing the analysis.
That matters more than any benchmark. Excel has roughly 1.1 billion users. Most of them will never interact with a 1-million-token context window or care about SWE-Bench scores. But an AI that builds a DCF model from a text description, or debugs a broken VLOOKUP, or summarizes data across tabs? That changes Tuesday morning for a financial analyst, a project manager, a small business owner.
Codex landed on Windows the day before, bringing multi-agent coding workflows, native PowerShell sandboxing, and IDE integrations to a much larger developer audience. And Codex Security, evolved from the Aardvark project, entered research preview as an AI agent that scans repositories, builds threat models, validates vulnerabilities in sandboxed environments, and proposes concrete patches. In early deployments, it scanned 1.2 million commits and surfaced over 10,000 high-severity issues.
None of these products needed GPT-5.4. They needed distribution, integrations and trust. The engine was already good enough, and what changed is where it's deployed.
## Anthropic does the same
Anthropic is running the same playbook. It launched Claude Marketplace the same week, giving enterprises access to Claude-powered tools from partners like GitLab, Replit, Harvey, and Snowflake. Claude Code Review uses multi-agent analysis to scan pull requests and post inline findings on the specific lines of code where issues appear. The Claude Code skills ecosystem has crossed 60,000 published skills, essentially SOPs that give the model specialized knowledge for specific tasks.
Both labs are heading to the same place: the product is the model embedded in the workflow where work happens. GitHub repos, Excel spreadsheets, security pipelines, financial terminals.
The moat is who gets deeper into the daily tools people already use, not who scores higher on the next benchmark.
## Intelligence is a commodity
Frontier models are converging. The gap between the best models from OpenAI, Anthropic, and Google is narrowing with each release. When everyone has a model that scores in the 80s on knowledge work benchmarks, the benchmark stops being the differentiator.
Distribution and integration differentiate. Compare a powerful model behind a chat interface with that same model living inside Excel, reviewing your pull requests, scanning your codebase for vulnerabilities, or pulling FactSet data into your analysis without leaving the spreadsheet.
For developers working across multiple models, this is already obvious. The gap between frontier models matters less than the gap between good and bad tooling. A slightly less capable model with great IDE integration, reliable context handling, and smooth CI/CD hooks will outperform a marginally better model that you have to copy-paste into.
## The pipe wins
GPT-5.4 is impressive, but it won't change how most people work this month.
ChatGPT for Excel will. Codex on Windows will. Claude Code Review on your next pull request will.
The model doesn't win. The pipe does.
### References
1. "Introducing GPT-5.4," OpenAI, March 5, 2026. [https://openai.com/index/introducing-gpt-5-4/](https://openai.com/index/introducing-gpt-5-4/)
2. "OpenAI launches GPT-5.4 with Pro and Thinking versions," TechCrunch, March 5, 2026. [https://techcrunch.com/2026/03/05/openai-launches-gpt-5-4-with-pro-and-thinking-versions/](https://techcrunch.com/2026/03/05/openai-launches-gpt-5-4-with-pro-and-thinking-versions/)
3. "Introducing ChatGPT for Excel and new financial data integrations," OpenAI, March 5, 2026. [https://openai.com/index/chatgpt-for-excel/](https://openai.com/index/chatgpt-for-excel/)
4. "OpenAI upgrades ChatGPT engine for Excel and Google Sheets," Axios, March 5, 2026. [https://www.axios.com/2026/03/05/openai-gpt-54-chatgpt-office](https://www.axios.com/2026/03/05/openai-gpt-54-chatgpt-office)
5. "OpenAI brings its Codex coding app to Windows," Engadget, March 4, 2026. [https://www.engadget.com/ai/openai-brings-its-codex-coding-app-to-windows-195345429.html](https://www.engadget.com/ai/openai-brings-its-codex-coding-app-to-windows-195345429.html)
6. "Codex Security: now in research preview," OpenAI, March 6, 2026. [https://openai.com/index/codex-security-now-in-research-preview/](https://openai.com/index/codex-security-now-in-research-preview/)
7. "OpenAI Codex Security Scanned 1.2 Million Commits and Found 10,561 High-Severity Issues," The Hacker News, March 2026. [https://thehackernews.com/2026/03/openai-codex-security-scanned-12.html](https://thehackernews.com/2026/03/openai-codex-security-scanned-12.html)
8. "Anthropic launches Claude Marketplace, giving enterprises access to Claude-powered tools," VentureBeat, March 7, 2026. [https://venturebeat.com/technology/anthropic-launches-claude-marketplace-giving-enterprises-access-to-claude](https://venturebeat.com/technology/anthropic-launches-claude-marketplace-giving-enterprises-access-to-claude)
9. "Code Review," Claude Code Docs. [https://code.claude.com/docs/en/code-review](https://code.claude.com/docs/en/code-review)
10. "GPT-5.4: Native Computer Use, 1M Context Window, Tool Search," DataCamp, March 6, 2026. [https://www.datacamp.com/blog/gpt-5-4](https://www.datacamp.com/blog/gpt-5-4)
