---
title: "Applying vibe coding to everything"
date: "2026-04-11T23:16:00.000+08:00"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Developers always feel AI first. They adopted copilots before anyone else, handed whole codebases to agents before anyone else, and got a catchy name for the new way of working before anyone else. Coding was only the start. The habits that formed in software are now spreading to law, medicine and pretty much every knowledge job. So I'm less interested in whether "vibe coding" applies beyond code than in what happens when it does.
## Where vibe coding started
In February 2025, Andrej Karpathy posted a now-famous tweet about a new way he'd been writing software. He called it "vibe coding," a workflow where you "fully give in to the vibes, embrace exponentials, and forget that the code even exists." He accepted every AI change without reading diffs, pasted error messages back into the chat with no comment, and let the codebase grow past what he understood.
The term hit a nerve. Within weeks it had a Wikipedia entry. By the end of the year, Collins English Dictionary made it Word of the Year. Millions of developers were already working this way. They just didn't have a word for it.
The idea is simple. Instead of writing code line by line, you describe what you want in plain language, let the AI generate it, and steer by outcomes instead of implementation. You're the director now, not the typist.
## Developers as the canary
It happened to developers first for a reason. Software suits AI automation better than almost anything. Code is structured, testable and deterministic. You can check whether a program works by running it. Feedback loops are tight. And most of the history of programming is already sitting in the training data.
That made coding the perfect proving ground for large language models. GitHub Copilot arrived in 2021. By 2024, coding agents could handle multi-file changes. By early 2026, Karpathy had moved on from "vibe coding" to "agentic engineering": developers direct AI agents with high-level oversight, judgment and taste, and the agents handle implementation.

```mermaid
timeline
    2021 : GitHub Copilot arrives
    2024 : Agents handle multi-file changes
    Feb 2025 : Karpathy coins "vibe coding"
    Early 2026 : "Agentic engineering"
```

AI lands in software first, then spreads outward. Coding agents came first. General-purpose agents are next.
## What if we apply this to everything?
If AI can write production-ready code from a plain-language description, why not a legal contract? A medical diagnosis? A financial analysis?
In a lot of cases it already can, at least partly.
**Law.** Thomson Reuters' 2025 Future of Professionals Report says AI tools for document review, legal research and contract analysis could save lawyers nearly 240 hours a year. Harvey, a legal AI platform, is building agents specifically for the legal industry. "Vibe lawyering" is already a phrase people use: lawyers prompt AI to draft agreements and briefs, then review the output instead of writing from scratch.
**Medicine.** Google's Med-PaLM passed the US Medical Licensing Exam with expert-level scores. AI can now read radiology scans, suggest differential diagnoses and summarize patient histories. A doctor describing symptoms in plain language and getting back a diagnostic workup is not science fiction anymore.
**Finance, consulting, operations.** Same pattern. Describe the output, let the agent generate it, steer by results. Gartner predicts 40% of enterprise applications will embed task-specific AI agents by 2026.
Every time, the professional moves from *doing the work* to *directing and checking the work*. That's exactly what happened to developers when they went from writing code to guiding agents.
## Vibe lawyering, vibe doctoring, vibe everything
If vibe coding means "describe what you want, accept the output, iterate by vibes," here's what that looks like elsewhere.
**Vibe lawyering** could mean prompting an AI to draft a non-disclosure agreement, skimming it for obvious problems, and sending it to the client. You don't write the clauses. You don't care about the exact legal wording, as long as the intent is there and the risks are covered.
**Vibe doctoring** could mean describing a patient's symptoms to an AI, getting a ranked list of likely diagnoses with evidence, ordering the suggested tests, and trusting the system unless something feels off.
**Vibe accounting** could mean feeding financial data into an agent, having it prepare quarterly reports, and reading the summary instead of building every spreadsheet by hand.
Each one moves the person from execution to oversight.
## Where it breaks
Karpathy was careful to say vibe coding was "not too bad for throwaway weekend projects." Nothing he built that way was mission-critical. He wasn't writing aircraft control systems.
Now take a legal contract that decides custody of a child. A diagnosis that decides whether someone gets surgery. A financial report that moves markets.
The stakes are different. In code you can run tests, deploy to staging, roll back. Feedback is fast and failure is usually cheap.
In law and medicine, feedback is slow, stakes are high, and mistakes can be permanent. You can't roll back a wrong diagnosis or a bad contract that's already signed.
The workflow of vibe coding (describe intent, let AI execute) transfers to almost any knowledge job. The attitude (accept output without careful review) gets dangerous once the consequences are serious.
## From vibes to agentic engineering, everywhere
Karpathy's shift from "vibe coding" to "agentic engineering" applies outside software too.
Agentic engineering keeps the productivity gains and puts the human judgment back. The professional still directs the AI. The professional still reviews, verifies and owns the result. The AI does the execution. The human brings oversight, taste and accountability.
For lawyers, that means AI drafts the contract and you read every clause. For doctors, AI suggests diagnoses and you apply clinical judgment before acting. For anyone, it means taking the extra output AI gives you without dropping the rigor the work needs.
I doubt the future is "vibe doctoring" in the reckless sense. It's agentic medicine, agentic law, agentic finance: professionals directing AI agents with real expertise and oversight, getting done in hours what used to take days.
## Everyone else is next
Developers lived the future of work before everyone else. They went from writing every line to directing agents that write it for them. They named it, argued about its limits, and turned it into something more disciplined.
Every knowledge worker is about to go through the same thing. The tools, the vocabulary and the culture shift are all coming. For each profession, the question is how much oversight the stakes call for.
## References
1. Andrej Karpathy, original "vibe coding" tweet, February 2025. [https://x.com/karpathy/status/1886192184808149383](https://x.com/karpathy/status/1886192184808149383)
2. "Vibe coding," Wikipedia. [https://en.wikipedia.org/wiki/Vibe_coding](https://en.wikipedia.org/wiki/Vibe_coding)
3. "What is vibe coding?" Google Cloud. [https://cloud.google.com/discover/what-is-vibe-coding](https://cloud.google.com/discover/what-is-vibe-coding)
4. Thomson Reuters, "How AI is transforming the legal profession," 2025. [https://legal.thomsonreuters.com/blog/how-ai-is-transforming-the-legal-profession/](https://legal.thomsonreuters.com/blog/how-ai-is-transforming-the-legal-profession/)
5. "Should You Be 'Vibe Lawyering' with Generative AI?" Attorney at Work. [https://www.attorneyatwork.com/should-you-be-vibe-lawyering-with-generative-ai/](https://www.attorneyatwork.com/should-you-be-vibe-lawyering-with-generative-ai/)
6. "Can AI Replace Lawyers, Doctors, and Teachers?" Blockchain Council, October 2025. [https://www.blockchain-council.org/ai/can-ai-replace-lawyers-doctors-and-teachers/](https://www.blockchain-council.org/ai/can-ai-replace-lawyers-doctors-and-teachers/)
7. "Ethical-legal implications of AI-powered healthcare in critical perspective," PMC. [https://pmc.ncbi.nlm.nih.gov/articles/PMC12263600/](https://pmc.ncbi.nlm.nih.gov/articles/PMC12263600/)
8. "'Vibe Coding' Inventor Andrej Karpathy Has a New Term for A.I. Engineering," Observer, February 2026. [https://observer.com/2026/02/andrej-karpathy-new-term-ai-coding/](https://observer.com/2026/02/andrej-karpathy-new-term-ai-coding/)
9. "What is Agentic Engineering?" IBM. [https://www.ibm.com/think/topics/agentic-engineering](https://www.ibm.com/think/topics/agentic-engineering)
10. "Agentic AI Takes Over, 11 Shocking 2026 Predictions," Forbes, December 2025. [https://www.forbes.com/sites/markminevich/2025/12/31/agentic-ai-takes-over-11-shocking-2026-predictions/](https://www.forbes.com/sites/markminevich/2025/12/31/agentic-ai-takes-over-11-shocking-2026-predictions/)
11. "AI agents: The future of artificial intelligence," Esade. [https://dobetter.esade.edu/en/AI-agents](https://dobetter.esade.edu/en/AI-agents)
