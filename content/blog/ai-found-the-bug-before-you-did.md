---
title: "AI found the bug before you did"
date: "2026-04-13"
lastEdited: "2026-05-05T04:37:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

For most of its 30 years, cURL has been reviewed by humans. Developers, security researchers and static analysis tools have gone over its source code in round after round of audits. Then, in early 2026, Daniel Stenberg, cURL's creator and lead maintainer, posted something that would have been unthinkable a year earlier. The AI slop bug reports had stopped. In their place came a growing stream of good security reports, almost all made with the help of AI, arriving more often than he'd ever seen.
Three months into 2026, the cURL team had found and fixed more vulnerabilities than in each of the previous two full years. Stenberg ran AI over his own code and, with one click, it flagged over 100 bugs that had survived rounds of human review and traditional static analyzers. "Almost magical," he called it.
AI is now better than most humans at finding software bugs, and the effects reach well past cURL.
## The shift became real in early 2026
Stenberg isn't the only one seeing it. NPR's coverage of Anthropic's Project Glasswing quoted him directly: AI models got noticeably better at bug-finding in early 2026, after new frontier models came out in late 2025. The quality gap closed fast. 2024 and 2025 were defined by a flood of low-quality AI-generated "slop" reports that buried maintainers, and that flood eventually pushed Stenberg to shut down cURL's bug bounty in January 2026. The reports arriving now were specific, accurate and actionable.
ZeroPath, an AI-powered static analysis tool, is a good example. Its scanner found 170 verified issues in cURL alone, across HTTP/3, SMTP, IMAP and TFTP, catching C footguns and logic bugs no previous tool had. Joshua Rogers, a security researcher who tracked the results, said about 98% of the bugs recently reported and fixed in cURL were found by ZeroPath. For a project under constant human scrutiny for three decades, that's a staggering number.
Wordfence, which tracks vulnerability research across WordPress, reported a 453% jump in submissions since October 2025. By March 2026, AI-assisted research had overtaken reports made without AI. It happened suddenly.
## Project Glasswing as a case study
If cURL is the grassroots version, Anthropic's Project Glasswing is the institutional one. Announced in April 2026, Glasswing is a cybersecurity initiative built around Claude Mythos Preview, an unreleased frontier model Anthropic decided was too dangerous to release publicly because of what it can do in cybersecurity.
Mythos Preview has already found thousands of high-severity vulnerabilities, including some in every major operating system and web browser. Among them: a 27-year-old bug in OpenBSD, an operating system built specifically for security, and a 16-year-old vulnerability in FFmpeg that automated testing tools had missed despite running the affected line of code five million times.
Anthropic didn't train Mythos for cybersecurity. The skill fell out of general improvements in coding and reasoning. So you can't fence it off as a niche security product. Every frontier model that gets better at understanding code will, as a side effect, get better at breaking it.
The Glasswing coalition is a who's-who of tech: Amazon Web Services, Apple, Broadcom, Cisco, CrowdStrike, Google, JPMorganChase, the Linux Foundation, Microsoft, NVIDIA and Palo Alto Networks, plus over 40 more organisations that maintain critical software infrastructure. Anthropic committed up to \$100 million in usage credits. Nobody spends that on a research experiment. It's an admission that vulnerability hunting has changed for good.
## The asymmetry problem
Software security has ugly math. Defenders need to find every bug. Attackers need one.
That asymmetry was always there. AI amplifies it on both sides at once. The capability that lets Mythos Preview find thousands of vulnerabilities for defenders means equivalent models, once they spread, will find the same ones for attackers. A Forrester analyst put it this way: discovery isn't the bottleneck anymore. Interpretation, prioritisation and remediation are.
Bradley Smith, Deputy CISO at BeyondTrust, was blunt about the Glasswing announcement: "Those who are presenting it as giving the good guys a head start mischaracterizes where we actually are. The adversary already has AI working for them." His team had already seen AI-assisted tooling shrink the exploitation window for critical vulnerabilities from weeks to minutes, and that was with current-generation tools, months before Mythos.
CNN's report on Mythos laid out the escalation. Behind Mythos is the next OpenAI model and the next Google Gemini, and a few months behind them are the open-source models. When open-weight models reach this level, which credible estimates put at months rather than years, AI-driven attacks will grow in volume and sophistication to a point most organisations aren't built to handle.
## The bug bounty economy is already breaking
You can already see the economic damage. Stenberg ended cURL's bug bounty in January 2026 after six years, \$86,000 paid out and 78 confirmed vulnerabilities fixed. The program was drowning in garbage reports and the team had to stop the bleeding. The Internet Bug Bounty program followed, stopping monetary awards at the end of March.
Then it took a turn. Once the bounty ended and nobody could get paid for slop, the quality of AI-assisted reports went way up. HackerOne paused bug bounties for a different reason: automated discovery was producing so many legitimate findings that the bottleneck moved entirely to remediation, which bounties don't pay for.
Forrester's analysis of Glasswing spelled out what this means for penetration testing. Traditional pentests cost between \$20,000 and \$120,000, priced on the idea that discovery expertise is scarce. They now face falling revenue, because Mythos Preview surfaced thousands of comparable vulnerabilities on its own in weeks, with no billable hours. Finding bugs no longer sets you apart.
Security researchers aren't obsolete, but their job is changing fast. The value is moving from "can you find the bug" to "can you understand the codebase, judge real-world exploitability, prioritise fixes and guide organisations through them." Scanning code for known patterns is being automated. The judgment work is still human, for now.
## The irony: AI also generates buggy code
AI is becoming the best bug finder while also being a prolific bug creator. The data on AI-generated code security is bad.
Veracode's 2025 research found 45% of AI-generated code introduces OWASP vulnerabilities. CodeRabbit's analysis showed AI-produced code has a 2.74x higher vulnerability rate than human-written code. [Escape.tech](http://Escape.tech) scanned 5,600 applications built mainly with AI coding tools and found over 2,000 vulnerabilities, 400+ exposed secrets and 175 instances of personally identifiable information sitting in the open. Stack Overflow's analysis of 470 GitHub repos found AI created 1.7 times as many bugs as humans overall, with 1.3 to 1.7 times more critical and major issues.
The New York Times called it "code overload." AI coding tools let so much code get written so quickly that companies can't keep up with reviewing, testing and securing it. The same tech that speeds up creation speeds up the creation of vulnerabilities.
Both come from one capability pointed in two directions. AI is extremely good at pattern-matching across code, which makes it good at writing plausible code and at finding flaws in code. Writing code is generative and naturally error-prone. Scanning code is analytical and rewards exhaustive coverage. AI's strengths fit the second job better.
## What smaller teams should do
If you're an indie developer or run a small team, here's what to change now.
Add AI-powered security scanning to your workflow. Tools like ZeroPath, Snyk and others find real bugs that traditional linters and SAST tools miss. Skipping them gets more expensive as the attack surface grows.
Assume your code has vulnerabilities no human reviewer has caught. That was always true. Now it's impossible to ignore. If an AI scanner can flag over 100 bugs in cURL, maintained for 30 years by one of the most careful developers in open source, your codebase isn't immune.
Put remediation before discovery. Finding the bug isn't the bottleneck anymore. Fixing it, testing the fix, deploying it and checking it didn't break something else is. Spend on CI/CD pipelines, automated testing and dependency management.
If you use AI to write code, use AI to audit it too. Don't trust one model's output without checking. AI scanners catching AI-written vulnerabilities is a bit absurd, but it's the most practical defence available right now.
## The 30-year-old codebase and the new world
It fits that cURL is at the center of this. It's older than the internet most people know. It runs on billions of devices, from cars to medical equipment to every major operating system. Humans wrote, maintained and secured it for three decades.
In a matter of months, AI found more bugs in it than years of human review. The humans weren't careless. AI can analyse at a scale no person can, spot patterns across millions of lines of code and test hypotheses at a speed with no human equivalent.
Stenberg said it himself: "LLMs have now bypassed human capability for bug finding." He maintains one of the most widely deployed pieces of software on the planet.
AI already owns vulnerability discovery. The open question is whether defence can scale faster than offense. Glasswing bets it can, if the right organisations get the right tools and have the will to act on what they find. The 90-day window Glasswing's coalition has before equivalent capabilities spread more widely is not a comfortable margin.
On balance, it's a good thing. Software that ran with hidden flaws for decades is getting secured. Vulnerabilities that survived millions of automated test runs are getting caught. Defenders have the most powerful tool they've ever had, and attackers have the same one.
## References
1. [How AI is getting better at finding security holes](https://www.npr.org/2026/04/11/nx-s1-5778508/anthropic-project-glasswing-ai-cybersecurity-mythos-preview), NPR
2. [Project Glasswing: Securing critical software for the AI era](https://www.anthropic.com/glasswing), Anthropic
3. [The end of the curl bug-bounty](https://daniel.haxx.se/blog/2026/01/26/the-end-of-the-curl-bug-bounty/), Daniel Stenberg
4. [Daniel Stenberg on AI security reports](https://www.linkedin.com/posts/danielstenberg_hackerone-activity-7446667043996725249-ZhEU), LinkedIn
5. [How ZeroPath's AI Code Scanner Won Over the curl Project with 170 Valid Bug Reports](https://zeropath.com/blog/how-zeropath-won-over-curl-with-170-valid-bugs), ZeroPath
6. [Retrospective: AI-powered security engineers and source code scanners](https://joshua.hu/retrospective-zeropath-ai-sast-source-code-security-scanners-vulnerability), Joshua Rogers
7. [The Increasing Role of AI in Vulnerability Research](https://www.wordfence.com/blog/2026/04/the-increasing-role-of-ai-in-vulnerability-research/), Wordfence
8. [Tech giants launch AI-powered 'Project Glasswing' to identify critical software vulnerabilities](https://cyberscoop.com/project-glasswing-anthropic-ai-open-source-software-vulnerabilities/), CyberScoop
9. [AI slop got better, so now maintainers have more work](https://www.theregister.com/2026/04/06/ai_coding_tools_more_work/), The Register
10. [Anthropic's next model could be a 'watershed moment' for cybersecurity](https://www.cnn.com/2026/04/03/tech/anthropic-mythos-ai-cybersecurity), CNN
11. [Project Glasswing: The 10 Consequences Nobody's Writing About Yet](https://www.forrester.com/blogs/project-glasswing-the-10-consequences-nobodys-writing-about-yet/), Forrester
12. [What Are Security Experts Saying About Claude Mythos and Project Glasswing?](https://www.securitymagazine.com/articles/102226-what-are-security-experts-saying-about-claude-mythos-and-project-glasswing), Security Magazine
13. [AI-Led Remediation Crisis Prompts HackerOne to Pause Bug Bounties](https://www.darkreading.com/application-security/ai-led-remediation-crisis-prompts-hackerone-pause-bug-bounties), Dark Reading
14. [The Security Crisis in AI-Generated Code in 2026](https://blog.vibecoder.me/security-crisis-ai-generated-code-2026), Vibe Coder
15. [Are bugs and incidents inevitable with AI coding agents?](https://stackoverflow.blog/2026/01/28/are-bugs-and-incidents-inevitable-with-ai-coding-agents/), Stack Overflow
16. [The Big Bang: A.I. Has Created a Code Overload](https://www.nytimes.com/2026/04/06/technology/ai-code-overload.html), The New York Times
17. [Project Glasswing Marks a Turning Point for Cybersecurity](https://arcticwolf.com/resources/blog/project-glasswing-marks-a-turning-point-for-cybersecurity/), Arctic Wolf
18. [Project Glasswing: What Security Leaders Should Know and Do Now](https://www.rapid7.com/blog/post/ai-what-project-glasswing-means-for-security-leaders), Rapid7
