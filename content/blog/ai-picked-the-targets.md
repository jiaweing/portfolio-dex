---
title: "AI picked the targets"
date: "2026-04-02"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

On the first morning of Operation Epic Fury, the U.S. military struck over 1,000 targets in Iran within 24 hours, more than doubling the pace of the opening salvo of the 2003 Iraq invasion. By the end of March 2026, the total had climbed past 11,000. The system that made this possible wasn't a new missile or a bigger fleet. It was software: Project Maven, a Palantir-run AI targeting platform that fuses satellite imagery, drone feeds, radar data, and signals intelligence into a single interface, then classifies targets, recommends weapons, and generates strike packages in near real time.

```mermaid
flowchart LR
  A["Satellite imagery"] --> F["Maven: fused picture"]
  B["Drone feeds"] --> F
  C["Radar data"] --> F
  D["Signals intelligence"] --> F
  F --> G["Classify and prioritize targets"]
  G --> H["Recommend weapons"]
  H --> I["Strike package and legal justification"]
  I --> J["Human approval"]
```

AI in warfare is operational now, and most people haven't noticed.
## From classified experiment to combat backbone
Project Maven started quietly in April 2017, when Deputy Secretary of Defense Robert Work established the Algorithmic Warfare Cross-Functional Team inside the Pentagon. The original goal was modest. Use machine learning to help analysts process the crushing volume of drone surveillance footage pouring in from operations against ISIS. Marine Corps Colonel Drew Cukor and Air Force Lt. Gen. Jack Shanahan led the effort, describing it as a "pathfinder" to bring AI into the Department of Defense.
Google was the first major tech partner, but not for long.
In 2018, over 3,100 Google employees signed an internal letter addressed to CEO Sundar Pichai, stating bluntly: "We believe that Google should not be in the business of war." About a dozen engineers resigned in protest. Google announced it would not renew the Maven contract and published a set of AI principles that explicitly forbade work on weapons and surveillance projects violating international norms.
Palantir stepped in without hesitation. The secretive data analytics company, founded by Peter Thiel, took over Maven and ran it as an internal project codenamed "Tron." Over the following years, Palantir built out the Maven Smart System into something far more ambitious than Google's original computer vision work.
## What Maven does
It isn't a single chatbot deciding who lives and who dies. Maven is an AI-powered command and control platform that compresses the military "kill chain" into a much shorter timeline.
The system ingests data from every available intelligence source: satellite imagery, signals intelligence (intercepted communications), surveillance feeds, human intelligence reports, and open-source data. It fuses all of this into a single operational picture, which Bloomberg reporter Katrina Manson describes as "imagine Google Earth for war, a map of war with white dots, infused with information like elevation, coordinate, what is precisely there, whether it's friendly or foe."
From there, Maven can identify and prioritize targets in near real time, generate GPS coordinates for strikes, recommend which weapons system to use for each target, and produce automated legal justifications under the laws of armed conflict. What once took intelligence analysts and targeting officers weeks, Maven compresses into hours or minutes. According to a Center for Security and Emerging Technology report, the system's goal is to help a commander process 1,000 tactical decisions per hour. In a 2024 demonstration, 20 soldiers using Maven matched the targeting throughput that required over 2,000 staffers during Operation Iraqi Freedom.
Anthropic's Claude model was embedded within Maven, handling intelligence analysis, target prioritization, operational planning, and more. The Verge called the result "an AI-powered Kanban board for killing people."
## The Anthropic split
The Pentagon's fight with Anthropic became a flashpoint of the war.
Anthropic's contract with the Department of Defense contained two restrictions: Claude could not be used for mass surveillance of American citizens, and it could not be used with autonomous weapons that kill without human involvement. The Pentagon demanded the ability to use Claude for "all lawful purposes," arguing that existing law already prohibited those things, making the contractual restrictions redundant.
Anthropic held firm. The Pentagon responded by designating the company a "national security supply chain risk," effectively blacklisting one of the country's most capable AI startups as though it were a Chinese military front. President Trump called Anthropic a "Radical Left AI company" on social media. Hours after the administration announced the severing of ties, the military was still using Claude in active combat operations in Iran.
Anthropic faces tens of billions of dollars in lost direct and indirect government contracts. As Axios reported, no other AI model on the market, not ChatGPT, Gemini, or Grok, could match Claude's performance for military applications. The stand was expensive.
## When AI gets it wrong
On the first morning of Operation Epic Fury, American forces struck the Shajareh Tayyebeh primary school in Minab, southern Iran, hitting the building at least twice during the morning session. Between 175 and 180 people were killed, most of them girls between the ages of seven and twelve.
The public reaction was to blame AI, an easy narrative after weeks of headlines about Claude-powered targeting. The preliminary Pentagon investigation said otherwise. The strike resulted from outdated targeting data, a failure of the human intelligence pipeline that fed Maven, not a malfunction of the AI.
That doesn't clear the Pentagon. As Military Times reported, the system "compresses kill-chain reasoning and decision making into the fastest timelines ever seen on the battlefield." When you reduce a process that used to involve hundreds of analysts checking each other's work into something that takes minutes and is processed by a small team, errors like this multiply. The AI didn't choose the wrong target. Humans fed it bad data, and the system moved too fast for anyone to catch the mistake.
Craig Jones, an expert on modern warfare, put it this way on Democracy Now: "You're reducing a massive human workload of tens of thousands of hours into seconds and minutes. You're reducing workflows, and you're automating human-made targeting decisions in ways which open up all kinds of problematic legal, ethical and political questions."
## The "human in the loop" problem
The Pentagon has consistently framed Maven as a "human-in-the-loop" decision support system. Humans approve every strike. The AI just recommends.
When a system can nominate up to 1,000 targets per hour, each with automatically generated GPS coordinates, weapons recommendations, and legal justifications, what does "human approval" look like? A person clicking through a queue at machine speed is not exercising judgment over life and death. As one researcher noted, "human in the loop" becomes a rubber stamp when the system produces targets faster than any human could meaningfully evaluate them.
Software has this pattern already. It shows in content moderation, where human reviewers approve or reject AI recommendations at rates that make genuine review impossible. and in autonomous driving, where "human oversight" means a distracted operator who is supposed to grab the wheel in a fraction of a second. The military version has higher stakes than either.
The civilian AI world argues about about chatbot guardrails, prompt injection, and whether an assistant might say something offensive. Meanwhile, the same underlying technology has been given permissions over life and death, with "human oversight" that operates at a pace designed to prevent meaningful oversight from occurring.
## The revolving door of ethics
Google walked away from Maven under employee pressure and published ethical AI principles. Three years later, the company was cozying back up to the Pentagon, just more quietly. Palantir, which never pretended to have ethical qualms about defense work, took the contract and turned it into a multi-billion dollar business.
Anthropic repeats the pattern. A company builds the most capable AI on the market, sets boundaries on its military use, and gets blacklisted. The Pentagon's message to the rest of Silicon Valley is to participate without conditions or be shut out.
By March 2026, the Pentagon had formalized Maven as a core military system with multi-year funding, growing from \$480 million in 2024 to \$13 billion. Palantir's stock has soared. The defense-tech pipeline rewards companies willing to build weapons and punishes those that set limits.
## AI governance
Project Maven is mainly a story about systems design decisions, not an anti-war story.
We worry endlessly about whether AI agents in our productivity tools have too many permissions. We debate whether a coding assistant should be able to execute shell commands. We build elaborate permission systems to prevent an AI from sending an email without approval. These concerns are real. But while we fine-tune access controls for calendar apps, the U.S. military has deployed an AI system that recommends which human beings should be killed, generates the legal justification for doing so, and selects the weapon to do it, all within minutes. The "human in the loop" is a person clicking through recommendations at a pace that precludes genuine deliberation.
The civilian AI safety community and the military AI community are having different conversations. One is about alignment, red-teaming, and constitutional AI. The other is about compressing the kill chain. The technology is the same, and the stakes are not.
Project Maven started in 2017. What's new is the scale, the speed, and that an AI company that tried to draw a line was made an example of. The systems design choices that led to 11,000 targets in 30 days, to a school strike caused by stale data moving through a pipeline too fast to catch, to a "human in the loop" who approves targets at machine speed, those choices were made by people, over years, in conference rooms and contract negotiations. The AI didn't pick the targets. People designed the system.
## References
1. Katrina Manson, "'God, It's Terrifying': How the Pentagon Got Hooked on AI War Machines," [Bloomberg Businessweek](https://www.bloomberg.com/news/features/2026-03-12/iran-war-tests-project-maven-us-ai-war-strategy), March 12, 2026
2. "The AI War on Iran: Project Maven, a Secretive Palantir-Run System, Helps Pentagon Pick Bomb Targets," [Democracy Now!](https://www.democracynow.org/2026/3/31/project_maven_manson_bloomberg_ai_warfare), March 31, 2026
3. "Speeding Up the 'Kill Chain': Pentagon Bombs Thousands of Targets in Iran Using Palantir AI," [Democracy Now!](https://www.democracynow.org/2026/3/18/ai_warfare), March 18, 2026
4. Tara Copp, Elizabeth Dwoskin, and Ian Duncan, "Anthropic's AI tool Claude central to U.S. campaign in Iran, amid a bitter feud," [The Washington Post](https://www.washingtonpost.com/technology/2026/03/04/anthropic-ai-iran-campaign/), March 4, 2026
5. "Anthropic's Claude used by Pentagon in war with Iran, official confirms," [The Hill](https://thehill.com/policy/defense/5799136-claude-pentagon-iran-war/)
6. "Deadly Iran school strike casts shadow over Pentagon's AI targeting push," [Military Times](https://www.militarytimes.com/news/your-military/2026/03/24/deadly-iran-school-strike-casts-shadow-over-pentagons-ai-targeting-push/), March 24, 2026
7. "U.S. at Fault in Strike on School in Iran, Preliminary Inquiry Says," [The New York Times](https://www.nytimes.com/2026/03/11/us/politics/iran-school-missile-strike.html), March 11, 2026
8. Kevin T Baker, "AI got the blame for the Iran school bombing. The truth is far more worrying," [The Guardian](https://www.theguardian.com/news/2026/mar/26/ai-got-the-blame-for-the-iran-school-bombing-the-truth-is-far-more-worrying), March 26, 2026
9. "Humans, not AI, are to blame for deadly Iran school strike, sources say," [Semafor](https://www.semafor.com/article/03/18/2026/humans-not-ai-are-to-blame-for-deadly-iran-school-strike-sources-say), March 18, 2026
10. "This system may allow small Army teams to probe 1,000 targets per hour," [Army Times](https://www.armytimes.com/news/your-army/2024/08/21/this-system-could-allow-small-army-teams-to-hit-1000-targets-per-hour/), August 21, 2024
11. "Palantir grabbed Project Maven defense contract after Google left the program," [Business Insider](https://www.businessinsider.com/palantir-took-over-from-google-on-project-maven-2019-12), December 2019
12. "'The Business of War': Google Employees Protest Work for the Pentagon," [The New York Times](https://www.nytimes.com/2018/04/04/technology/google-letter-ceo-pentagon-project.html), April 4, 2018
13. "How Anthropic's Pentagon deal could get revived," [Axios](https://www.axios.com/2026/03/26/anthropic-pentagon-ai-deal), March 26, 2026
14. "Anthropic officially told by DOD that it's a supply chain risk even as Claude used in Iran," [CNBC](https://www.cnbc.com/2026/03/05/anthropic-pentagon-ai-claude-iran.html), March 5, 2026
15. "AI targeting system doubles pace of US strikes in Iran," [AZ Family](https://www.azfamily.com/2026/03/26/ai-targeting-system-doubles-pace-us-strikes-iran/), March 26, 2026
16. Mike Brown, "The First AI War: How The Iran Conflict Is Reshaping Warfare," [Forbes](https://www.forbes.com/sites/mikebrown/2026/03/30/the-first-ai-war-how-the-iran-conflict-is-reshaping-warfare/), March 30, 2026
17. "Pentagon formalizes Palantir's Maven AI as a core military system with multi-year funding," [Tom's Hardware](https://www.tomshardware.com/tech-industry/artificial-intelligence/pentagon-formalizes-palantirs-maven-ai-as-a-core-military-system-with-multi-year-funding-platforms-investment-grows-to-usd13-billion-from-usd480-million-in-2024)
18. "Palantir's Maven Smart System is an AI-powered Kanban board for killing people," [The Verge](https://www.theverge.com/ai-artificial-intelligence/895030/palantirs-maven-smart-system-is-an-ai-powered-kanban-board-for-killing-people), March 14, 2026
19. "Project Maven," [Wikipedia](https://en.wikipedia.org/wiki/Project_Maven)
20. "AI in Iran: It's Not (Just) About Capabilities," [Defense Security Monitor](https://dsm.forecastinternational.com/2026/03/27/ai-in-iran-its-not-just-about-capabilities/), March 27, 2026
