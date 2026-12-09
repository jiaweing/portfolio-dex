---
title: "Stop finding prompts online"
date: "2026-05-23T18:11:00.000+08:00"
lastEdited: "2026-05-22T16:04:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Prompt Engineering","Agents","Notion"]
---

You've seen them everywhere: "Top 50 AI prompts for productivity," "The ultimate prompt library," "Copy-paste these prompts to 10x your workflow." Prompt marketplaces and listicles are booming. But if you're building AI agents, or using LLMs for anything past a single question and answer, copying prompts from the internet is one of the least useful things you can do.
## Generic prompts solve generic problems
A prompt you find online was written for someone else's context. It doesn't know your standard operating procedures, your team's writing style, your tools, or the outcomes you care about. It was written to look good in a blog post, not to fit into your work.
Take a prompt like "Act as a marketing expert and write a campaign brief." It might give you something decent-looking. It won't know your team uses a specific brief template, that your brand voice avoids exclamation marks, or that every campaign needs a compliance review section. All the value sits in the gap between "decent-looking" and "useful".
When researchers and practitioners explain why most prompts fail, they land on the same thing: **vagueness and lack of context**. A prompt without your constraints, goals and workflow details will always produce generic results. That's a flaw in the prompt, not the AI.
## Agents are not one-in, one-out
For a single image, a copied prompt can work fine. Image generation is mostly one-shot: one prompt, one output. You see someone's result, copy their prompt, and get something similar. Same for simple text completions or standalone questions.
Agents work differently. An agent runs across multiple steps, makes decisions, uses tools and works with your data over time. Its prompt is a set of **instructions, boundaries and behavioural guidelines** that shape how it thinks and acts across a whole workflow.
A generic agent prompt can't account for:
- Which tools your agent has access to
- What data sources it should prioritize
- How it should handle ambiguous situations in your specific domain
- What tone and format your team expects
- When it should stop and ask for human input
That's why prompt marketplaces for agents are mostly pointless. The prompt is the most context-dependent part of the whole system.
## Build it yourself, iteratively
You don't need prompt engineering expertise to write a good agent prompt. You need **iteration**.
Most modern AI tools, including Notion's built-in agent builder, let you describe what you want in plain language and refine from there. The process goes roughly like this:
1. **Start with a rough description** of what you want the agent to do. Don't overthink it.
2. **Test it** against real tasks from your workflow.
3. **Identify where it falls short.** Does it miss important context? Use the wrong tone? Skip steps you care about?
4. **Refine the instructions.** Add the missing context, clarify the boundaries, specify the edge cases.
5. **Repeat.** Keep going back and forth until the output consistently matches what you need.

```mermaid
flowchart LR
  A["Rough description"] --> B["Test on real tasks"]
  B --> C["Find where it falls short"]
  C --> D["Refine instructions"]
  D --> B
```

This loop is where the value comes from. Every round packs more of your knowledge, preferences and workflow into the prompt. After a few rounds you'll have something no generic prompt can match.
## Why sharing agent prompts doesn't help much either
What about sharing prompts with colleagues, or publishing them for others in your field? Using someone else's prompt as a **starting point or reference** is fine. Seeing how others structure their instructions can give you ideas.
Treating someone else's prompt as a finished product almost never works, though. Even in the same industry, two teams have different tools, different processes and different ideas of "good output". The prompt is where all that detail lives.
It's also why good AI practitioners tend to keep their prompts to themselves. It's less about secrecy and more that sharing them without the surrounding context is misleading. The prompt only works because of everything around it.
## The exception: non-agentic, single-shot use cases
To be fair, sometimes borrowing a prompt makes sense. Image generation is the clearest case. If someone shares a Midjourney prompt that produces a particular art style, you can copy it and get something similar. Same for simple text tasks where the output doesn't depend much on your context.
Video generation is a grey area. Models have got better at keeping subjects and styles consistent across generations, but a well-written prompt still only steers the output roughly. Results are less deterministic than images, so even copied prompts give more variable outcomes.
What decides it is whether the task is **contextual or self-contained**. Self-contained tasks (generate an image, translate a sentence, summarize a public article) can work with generic prompts. Contextual tasks (manage my project workflow, draft emails in my voice, triage my team's support tickets) can't.
## Start building, stop browsing
Next time you're about to search for "best AI agent prompts", open your AI tool's agent builder instead, describe what you want in a few sentences, and start iterating. You'll end up with something worth more than anything a prompt marketplace could sell you.
Your workflow is yours. Your prompts should be too.
## References
1. Reddit, r/PromptEngineering, "Why do generic AI prompts keep failing?" [https://www.reddit.com/r/PromptEngineering/comments/1qvwrr2/why_do_generic_ai_prompts_keep_failing/](https://www.reddit.com/r/PromptEngineering/comments/1qvwrr2/why_do_generic_ai_prompts_keep_failing/)
2. Arfa, "You're Using AI Wrong: Why 90% of Prompts Fail and What to Do Instead," AWS in Plain English. [https://aws.plainenglish.io/youre-using-ai-wrong-why-90-of-prompts-fail-and-what-to-do-instead-b125832f2733](https://aws.plainenglish.io/youre-using-ai-wrong-why-90-of-prompts-fail-and-what-to-do-instead-b125832f2733)
3. Lakera, "The Ultimate Guide to Prompt Engineering in 2026." [https://www.lakera.ai/blog/prompt-engineering-guide](https://www.lakera.ai/blog/prompt-engineering-guide)
4. Michael Dawson, "Prompt engineering: Big vs. small prompts for AI agents," Red Hat Developer, February 2026. [https://developers.redhat.com/articles/2026/02/23/prompt-engineering-big-vs-small-prompts-ai-agents](https://developers.redhat.com/articles/2026/02/23/prompt-engineering-big-vs-small-prompts-ai-agents)
5. Communications of the ACM, "Prompting Considered Harmful." [https://cacm.acm.org/opinion/prompting-considered-harmful/](https://cacm.acm.org/opinion/prompting-considered-harmful/)
6. AppFlowy, "Building Your Own Custom Prompt to Power Your AI Workflow." [https://appflowy.com/blog/Building-Your-Own-Custom-Prompt-to-Power-Your-AI-Workflow](https://appflowy.com/blog/Building-Your-Own-Custom-Prompt-to-Power-Your-AI-Workflow)
7. The Hard Thing, "Dead on arrival? Pitfalls of AI agent marketplaces." [https://hardthing.dev/ai-agents-marketplace/](https://hardthing.dev/ai-agents-marketplace/)
