---
title: "LLMs are smart enough, humans suck"
date: "2026-02-12"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

We keep blaming the models. "ChatGPT hallucinated again." "Claude didn't follow my instructions." "The AI gave me garbage." Most of the time the model did exactly what you asked. What you asked was vague, underspecified, or lazy.
LLMs in 2026 are very capable. They follow complex multi-step instructions, reason through nuanced problems, and produce structured output in almost any format. The bottleneck is us.
## The real failure mode is ambiguity
Most people talk to LLMs the way they'd text a coworker, assuming shared context that doesn't exist. "Summarize this." "Fix the bug." "Write something about cybersecurity." These feel like instructions but they're closer to wishes. The model has to guess your intent, your audience, your format and your definition of "good."
So you get output that technically answers the question and misses the point. Then, instead of looking at the input, we blame the output.
Lakera's 2026 prompt engineering guide says it plainly: "Clear structure and context matter more than clever wording. Most prompt failures come from ambiguity, not model limitations." The model works fine. Your request is incomplete.
## You wouldn't hand a contractor a napkin sketch and expect a house
Imagine hiring someone to build your website and saying, "Make it look good and have some pages." You'd never. You'd spell out the layout, the audience, the tone, the navigation, the content structure. You'd write requirements.
Yet that's how most people prompt LLMs. They skip requirements entirely, then act surprised when the output doesn't match the picture in their head.
Researchers at Carnegie Mellon University studied this gap. Their work on Requirement-Oriented Prompt Engineering (ROPE) found that what most people lack is the ability to state clear, complete requirements. The usual "prompt engineering" tricks (role-plays, "think step by step," tweaking wording) matter far less. In a controlled experiment with 30 novices, people trained on articulating requirements improved their prompt quality by 20%. People who got conventional prompt engineering training improved by 1%.
The models already know how to follow instructions. Humans don't know how to give them.
## The five ways we sabotage ourselves
Going through the research and real-world use, the same failure modes keep showing up.
### 1. We're too vague
"Summarize this report" invites the model to guess. For whom? In what format? How long? What matters most? Every missing piece of context is a coin flip the model makes for you.
### 2. We skip the structure
People write prompts as stream-of-consciousness paragraphs when the model needs organized input: context, task, constraints, format. Lakera's guide says to treat prompts the way a designer treats a brief, with labeled sections for role, instruction, context, examples and output constraints. Most people never bother.
### 3. We don't iterate
The CMU study found novices often give up after one try, or make random surface edits (a word here, "please" there) without working out what went wrong. Experienced users treat prompting like debugging. They find the gap between expected and actual output, work out which part of the prompt caused it, and fix that part.
### 4. We assume the model shares our context
You know what you mean. The model doesn't. It can't see your mental model, your preferences, your project history, or what happened in last Tuesday's meeting. Every interaction starts blank unless you give it context. Tito S., writing on LinkedIn, compared it to the early days of Boolean search: "Prompt engineering reminds me of Boolean searching, a specialized skill to overcome the communication gap between humans and IR systems."
### 5. We expect magic instead of precision
There's a persistent fantasy that the "right prompt" is a secret incantation. People pass around "one weird trick" templates and expect miracles. Prompting is communication. Good communication means being clear about what you want, who it's for, and what the output should look like.
## Better models make the gap more obvious
As LLMs improve, the human bottleneck gets more visible, not less. Better models follow instructions better, so the quality of your instructions counts for more.
The CMU researchers tested this. When they moved from GPT-4o to the stronger o3-mini reasoning model, the outputs tracked the quality of users' explicit requirements *more* closely, not less. A better engine doesn't help if you can't steer.
Sebastian Raschka, talking about the state of LLMs in 2025 and 2026, made a similar point: LLMs give people superpowers, but pure LLM output doesn't replace expert-crafted work. The variable that decides it is the human in the loop, the person who knows what to ask for and how to judge what comes back.
## What good looks like
Using an LLM well is less about tricks and more about discipline.
**Start with requirements, not prompts.** Before typing anything, decide what exactly you want, who it's for, what format it should be in, and what it should include and leave out. Write that down. Then turn it into a prompt.
**Be specific about constraints.** "Summarize this in three bullet points, each under 20 words, focusing on business impact" beats "summarize this" by a mile. Models do well with constraints. Give them guardrails and they'll stay inside them.
**Give context explicitly.** Don't assume shared knowledge. If the model needs background, give it. If the output depends on the audience, say so. If you have examples of good output, include them.
**Iterate like a debugger, not a gambler.** When the output misses, don't just re-roll. Read it, find the specific gap, and change the specific part of the prompt that caused it.
**Treat prompting as a skill, not a hack.** People who get great results from LLMs aren't using secret prompts. They think clearly about what they want, say it precisely, and refine from feedback. That's a skill, and it gets better with deliberate practice.
## It's a human gap
The distance between what LLMs can do and what most people get out of them is huge, and it's on us. The models are already good enough for most tasks. We're not holding up our end of the conversation.
It's fixable. You don't need to code. You don't need a PhD in machine learning. You need to get better at saying what you mean, completely and precisely, to a system that will do exactly what you ask.
## References
1. Lakera Team, "The Ultimate Guide to Prompt Engineering in 2026," Lakera Blog, January 2026. [https://www.lakera.ai/blog/prompt-engineering-guide](https://www.lakera.ai/blog/prompt-engineering-guide)
2. Qianou Ma, Weirui Peng, Chenyang Yang, Hua Shen, Kenneth Koedinger, and Tongshuang Wu, "What Should We Engineer in Prompts? Training Humans in Requirement-Driven LLM Use," Carnegie Mellon University, 2025. [https://www.cs.cmu.edu/\~sherryw/assets/pubs/2025-rope.pdf](https://www.cs.cmu.edu/~sherryw/assets/pubs/2025-rope.pdf)
3. Sebastian Raschka, "The State of LLMs 2025: Progress, Problems, and Predictions," Ahead of AI Newsletter, 2025. [https://magazine.sebastianraschka.com/p/state-of-llms-2025](https://magazine.sebastianraschka.com/p/state-of-llms-2025)
4. Tito S., "Prompt engineering reminds me of Boolean searching..." LinkedIn post, 2025. [https://www.linkedin.com/posts/tsierra_prompt-engineering-reminds-me-of-boolean-activity-7405244733138284544-9Zi_](https://www.linkedin.com/posts/tsierra_prompt-engineering-reminds-me-of-boolean-activity-7405244733138284544-9Zi_)
5. Addy Osmani, "My LLM coding workflow going into 2026," Medium, 2025. [https://medium.com/@addyosmani/my-llm-coding-workflow-going-into-2026-52fe1681325e](https://medium.com/@addyosmani/my-llm-coding-workflow-going-into-2026-52fe1681325e)
6. Duke University Libraries, "It's 2026. Why Are LLMs Still Hallucinating?" Duke University Libraries Blogs, January 2026. [https://blogs.library.duke.edu/blog/2026/01/05/its-2026-why-are-llms-still-hallucinating/](https://blogs.library.duke.edu/blog/2026/01/05/its-2026-why-are-llms-still-hallucinating/)
