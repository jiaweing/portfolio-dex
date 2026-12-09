---
title: "The best April Fools joke"
date: "2026-04-01T16:38:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Dev"]
tagColors: {"Dev":"blue"}
postTags: []
---

On March 31, 2026, the day before April Fools, developers got two stories so absurd they'd have been laughed off as jokes if they weren't real. North Korean hackers hijacked a major npm package. And Anthropic accidentally leaked Claude Code's entire source code. ## The setup
Every April 1st brings a wave of fake tech news: fake launches, fake acquisitions, fake open-source releases. Developers distrust anything posted around that date. On March 31, 2026, two things happened that nobody would have believed as April Fools posts.
## Joke one: North Korea hacked your HTTP client
Axios, the JavaScript HTTP client that sits in the dependency tree of what feels like every web app ever built, got compromised. Attackers hijacked a lead maintainer's npm account and published malicious versions 1.14.1 and 0.30.4. Those versions pulled in plain-crypto-js@4.2.1 as a dependency, which ran a postinstall script and quietly dropped a cross-platform remote access trojan. The packages stayed live for roughly two to three hours before they were pulled.
```mermaid
flowchart LR
  A["Maintainer npm account hijacked"] --> B["axios 1.14.1 / 0.30.4 published"]
  B --> C["Pulls in plain-crypto-js@4.2.1"]
  C --> D["postinstall script runs"]
  D --> E["Cross-platform RAT installed"]
```
Several security teams have since tied the attack to a North Korea-nexus group tracked as UNC1069, with overlaps to earlier WAVESHAPER tooling and infrastructure. Post "North Korea hacked axios and installed a RAT via a postinstall script" on April 1st and it's a decent bit. Instead it was just a Tuesday.
## Joke two: Anthropic shipped its own source code
Hours later, Anthropic published version 2.1.88 of the Claude Code CLI to npm. Inside the package was a large source map file exposing the full TypeScript codebase, including unreleased features and internal orchestration logic. The package came down fast, but mirrors were already spreading across GitHub and developer forums.
No model weights leaked. No user data was exposed. But how Claude Code thinks, routes tasks and enforces permissions was now public. As an April Fools tweet, "Anthropic accidentally open-sourced Claude Code" would have pulled plenty of likes and a few "wait, is this real?" replies. It was real.
## The damage
Axios is buried so deep in so many dependency trees that a two-hour window is enough to cause months of incident response. You never had to import plain-crypto-js yourself. A transitive install during that window could have run the payload. The malware lineage and infrastructure overlap with known campaigns point to a capable actor who goes after software supply chains on purpose.
The Claude Code leak hurts differently. Nobody's credentials were stolen. But the orchestration patterns, safety hooks and unshipped features Anthropic had been quietly building are now speeding up competitors. It also opens the door to a long tail of counterfeit builds that can hide real malware behind a trusted name.
## What to do about the axios compromise
Check your CI logs for installs between March 31, 2026 00:00 and 04:00 UTC. If axios@1.14.1, axios@0.30.4 or plain-crypto-js@4.2.1 shows up anywhere in the tree, treat that environment as compromised. Rotate every credential and token reachable from affected hosts, rebuild from clean lockfiles pinned to safe axios versions, and redeploy. Hunt for RAT persistence artifacts on macOS, Windows and Linux, and watch for the outbound C2 traffic flagged in the threat intel reports. Longer term, get long-lived npm tokens out of CI entirely. Short-lived OIDC trusted publishing should be the default, with no NPM_TOKEN fallback once OIDC is set up.
## What to do about the Claude Code leak
Install Claude Code only from official Anthropic channels. Look-alike repos and repackaged binaries are already circulating. If you run security reviews for your team, now is a good time to add rules for sourcing CLI tools from npm, require provenance attestations on packages, and treat unusually large source map artifacts as a publishing red flag.
## The punchline
North Korea slipping a RAT into a JavaScript HTTP client through a postinstall script. Anthropic shipping its own source code in a patch release. Both on the same day, the day before April 1st. Nobody wrote these as a bit.
The lesson is the usual one. The modern developer stack is a supply chain, and security comes down to boring decisions: token hygiene in CI, provenance on publishes, pinned dependencies, knowing where your tools come from. One compromised maintainer account rippled out across the whole npm world. One misconfigured publish step spilled months of engineering into the open.
## References
1. SANS Institute, Axios NPM Supply Chain Compromise: Malicious Packages Deliver Remote Access Trojan, March 31, 2026 ([https://www.sans.org/blog/axios-npm-supply-chain-compromise-malicious-packages-remote-access-trojan](https://www.sans.org/blog/axios-npm-supply-chain-compromise-malicious-packages-remote-access-trojan))
2. Google Cloud Threat Intelligence, North Korea-Nexus Threat Actor Compromises Widely Used Axios NPM Package, March 31, 2026 ([https://cloud.google.com/blog/topics/threat-intelligence/north-korea-threat-actor-targets-axios-npm-package](https://cloud.google.com/blog/topics/threat-intelligence/north-korea-threat-actor-targets-axios-npm-package))
3. The Hacker News, Axios Supply Chain Attack Pushes Cross-Platform RAT, March 31, 2026 ([https://thehackernews.com/2026/03/axios-supply-chain-attack-pushes-cross.html](https://thehackernews.com/2026/03/axios-supply-chain-attack-pushes-cross.html))
4. Huntress, Supply-Chain Compromise of axios npm Package, March 31, 2026 ([https://www.huntress.com/blog/supply-chain-compromise-axios-npm-package](https://www.huntress.com/blog/supply-chain-compromise-axios-npm-package))
5. HeroDevs, The Axios Compromise, What Happened, What It Means, and What You Should Do Right Now, March 31, 2026 ([https://www.herodevs.com/blog-posts/the-axios-compromise-what-happened-what-it-means-and-what-you-should-do-right-now](https://www.herodevs.com/blog-posts/the-axios-compromise-what-happened-what-it-means-and-what-you-should-do-right-now))
6. VentureBeat, Claude Code's source code appears to have leaked, March 31, 2026 ([https://venturebeat.com/technology/claude-codes-source-code-appears-to-have-leaked-heres-what-we-know](https://venturebeat.com/technology/claude-codes-source-code-appears-to-have-leaked-heres-what-we-know))
7. The Verge, Claude Code leak exposes a Tamagotchi-style pet and an always-on agent, March 31, 2026 ([https://www.theverge.com/ai-artificial-intelligence/904776/anthropic-claude-source-code-leak](https://www.theverge.com/ai-artificial-intelligence/904776/anthropic-claude-source-code-leak))
8. Cybernews, Anthropic inadvertently leaks source code for Claude Code CLI tool, March 31, 2026 ([https://cybernews.com/security/anthropic-claude-code-source-leak/](https://cybernews.com/security/anthropic-claude-code-source-leak/))
