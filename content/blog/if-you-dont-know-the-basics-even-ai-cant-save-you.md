---
title: "If you don’t know the basics, even AI can’t save you"
date: "2026-04-27T17:20:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Coding","Vibe Coding","Anthropic","Claude","ChatGPT","Prompt Engineering","Hallucinations","Safety","Learning","Productivity"]
---

A popular idea right now says AI has made expertise optional. You skip the fundamentals, point a language model at a problem, and get a professional-grade result. It sounds plausible, and sometimes it works. But when the output is subtly broken or the answer is confidently wrong, you need to know enough to notice. If you skipped the basics, you won't.
AI tools in 2026 are powerful amplifiers, and an amplifier without a signal produces noise.
## The illusion of competence
Anthropic, the company behind Claude, published a study on this. In a randomized controlled trial, developers who used AI coding assistance scored 17% lower on comprehension tests than those who coded by hand. That is roughly two letter grades of difference. The largest gap appeared in debugging questions, where AI-assisted developers were significantly worse at identifying broken code and explaining why it failed.
A follow-up study of 52 junior engineers found a big split. Developers who used AI to ask conceptual questions scored 65% or higher on assessments. Those who delegated code generation to AI scored below 40%. The tool was the same. What differed was whether the person using it understood enough to question the output.
The pattern shows up beyond coding. Researchers at Aalto University found that when people use AI tools like ChatGPT, the usual Dunning-Kruger effect disappears, and not for the better. Instead of low performers overestimating themselves and high performers underestimating, everyone overestimates. AI-literate users showed even greater overconfidence. The researchers attributed this to "cognitive offloading," where people trust the system's output without reflection or verification.
AI fails to teach you what you don't know, and it makes you think you know more than you do.
## What "the basics" means
Fundamentals don't mean memorizing syntax or reciting textbook definitions. They mean the understanding that lets you evaluate output, catch errors, and make judgment calls.
In software development, that means knowing why a particular data structure matters, not just knowing its name. It means understanding how systems interact, where security vulnerabilities tend to hide, and what makes code maintainable versus fragile. As one developer put it, AI tends to write brittle code that does not consider edge cases, business-specific use cases, or maintainability. It writes too much code, and more code means more surface area for bugs.
In writing, the basics are knowing what makes an argument coherent, what constitutes evidence versus assertion, and how to structure ideas for a specific audience. AI can generate fluent prose, but fluency is not the same as clarity, and clarity is not the same as insight.
In data analysis, the basics are understanding what a metric actually measures, knowing when a correlation is misleading, and recognizing when a dataset has gaps. An AI tool can produce beautiful charts from flawed assumptions without ever flagging the problem.
Across domains, AI handles execution and humans handle judgment. Judgment requires foundations that no tool can substitute.
## The vibe coding problem
"Vibe coding" shows this clearly. People with little or no programming knowledge use AI to generate entire applications through natural language prompts.
Working prototypes appear in hours instead of weeks. But Georgia Tech researchers who scanned over 43,000 security advisories found that vibe-coded applications are releasing batches of vulnerable code at an alarming rate. The code compiles and runs, and it also contains security holes that someone with basic programming knowledge would catch.
Forbes argued that vibe coding "collapses the distance between idea and artifact from months to hours," but in doing so, it bypasses every quality-control mechanism organizations developed over the last 30 years. Design review, security review, legal review, and the simple friction of having to convince an engineer your idea was worth building.
Stack Overflow's editorial team called vibe coders "the new worst coder" in the room, not because the tools are bad, but because using powerful tools without understanding what they produce is a recipe for invisible failure. As one Reddit commenter predicted, patient developers will carve out a lucrative niche rescuing vibe-coded applications in production where reality outstripped the creator's ability to hack their way out of the messes they stacked on top of each other.
## AI amplifies and does not educate
AI affects people with different skill levels differently. Anthropic's own earlier research showed that AI can speed up tasks by 80% when people already have the relevant skills. The productivity gains are real, but they accrue to people who already understand what they are doing.
For people still learning, the dynamic reverses. The same tools that accelerate experts can stunt the development of beginners. The study from Anthropic's Fellows Program found that "AI-enhanced productivity is not a shortcut to competence" and recommended that AI assistance be carefully adopted into workflows to preserve skill formation, particularly in safety-critical domains.
Think of a calculator. It's an incredible tool for someone who understands arithmetic. For someone who does not, it is a black box that produces numbers without meaning. If the calculator gives a wrong answer, the person without fundamentals has no way to notice.
AI tools work the same way, at a much larger scale and across far more domains.
## The expertise paradox
The people who benefit most from AI are the ones who need it least, because they could do the work without it. A senior developer who uses Copilot saves time because they can instantly evaluate, modify, and integrate what the tool produces. A medical professional who uses AI for diagnostic support can weigh the suggestion against years of clinical experience.
A beginner who relies on AI to produce work they cannot evaluate is in a different position. They are trusting an oracle, not using a tool. And anyone who has used AI for more than a week knows these oracles are often confidently wrong.
The World Economic Forum's Future of Jobs Report found that 39% of key workplace skills are expected to change by 2030. The skills replacing the old ones are not "prompt engineering" in isolation. They are analytical thinking, creativity, adaptability, and critical thinking, skills that require deep domain knowledge to apply effectively.
Harvard Business School put it this way: "AI is not a replacement for judgment. Knowing where to apply it, and where not to, is now a critical leadership skill."
## In practice
I'm not arguing against using AI. The tools are here, they are powerful, and ignoring them is a mistake too. AI changes what you need to know, but it does not reduce how much you need to know.
The bar is higher now. Anyone can generate a first draft of anything, so the value goes to the person who can tell whether that draft is good. Who can spot the subtle error in the logic, the hallucinated citation, the code that works today but will break under load, the analysis that draws a confident conclusion from insufficient data.
That person learned the basics well enough to evaluate AI output the way a master chef evaluates a recipe: by knowing what each ingredient does and what happens when the proportions are wrong, not by following it blindly.
If you are learning a new skill, learn the fundamentals first. Use AI to accelerate your practice, not to replace it. Ask it conceptual questions. Have it explain its reasoning. Challenge its output. But do not outsource your understanding.
If you already have expertise, use AI as the amplifier it is. Your knowledge is not obsolete. It is more valuable than ever, because you can tell when AI is wrong.
If you are tempted to skip the learning and go straight to the tools, remember that something will break, and you will need to understand what went wrong. AI will not be able to tell you, because it does not know. It generates the most probable next token.
The basics are the foundation everything else stands on, and no tool changes that.
## References
1. Shen, J. and Tamkin, A. "How AI Impacts Skill Formation." Anthropic Fellows Program, January 2026. [https://arxiv.org/abs/2601.20245](https://arxiv.org/abs/2601.20245)
2. Anthropic. "How AI assistance impacts the formation of coding skills." 2025. [https://www.anthropic.com/research/AI-assistance-coding-skills](https://www.anthropic.com/research/AI-assistance-coding-skills)
3. da Silva Fernandes, D. and Welsch, R. "AI use makes us overestimate our cognitive performance." Aalto University, 2025. [https://www.aalto.fi/en/news/ai-use-makes-us-overestimate-our-cognitive-performance](https://www.aalto.fi/en/news/ai-use-makes-us-overestimate-our-cognitive-performance)
4. Zhao, H. et al. "Vibe Security Radar." Georgia Institute of Technology Systems Software & Security Lab, 2026. [https://www.futurity.org/ai-generated-code-vulnerable-3330542/](https://www.futurity.org/ai-generated-code-vulnerable-3330542/)
5. Wingard, J. "Vibe Coding Will Break Your Company." Forbes, April 2026. [https://www.forbes.com/sites/jasonwingard/2026/04/23/vibe-coding-will-break-your-company/](https://www.forbes.com/sites/jasonwingard/2026/04/23/vibe-coding-will-break-your-company/)
6. Stack Overflow Blog. "A new worst coder has entered the chat: vibe coding without code knowledge." January 2026. [https://stackoverflow.blog/2026/01/02/a-new-worst-coder-has-entered-the-chat-vibe-coding-without-code-knowledge/](https://stackoverflow.blog/2026/01/02/a-new-worst-coder-has-entered-the-chat-vibe-coding-without-code-knowledge/)
7. Anthropic. "Estimating productivity gains from AI for programming." 2025. [https://www.anthropic.com/research/estimating-productivity-gains](https://www.anthropic.com/research/estimating-productivity-gains)
8. World Economic Forum. "Future of Jobs Report 2025." [https://www.weforum.org/stories/2025/01/future-of-jobs-report-2025-jobs-of-the-future-and-the-skills-you-need-to-get-them/](https://www.weforum.org/stories/2025/01/future-of-jobs-report-2025-jobs-of-the-future-and-the-skills-you-need-to-get-them/)
9. Lakhani, K. "AI for Leaders." Harvard Business School Online. [https://online.hbs.edu/blog/post/human-skills-ai-cant-replace](https://online.hbs.edu/blog/post/human-skills-ai-cant-replace)
10. Aspittel, A. "Teaching Code in the AI Era: Why Fundamentals Still Matter." DEV Community. [https://dev.to/aspittel/teaching-code-in-the-ai-era-why-fundamentals-still-matter-1k1g](https://dev.to/aspittel/teaching-code-in-the-ai-era-why-fundamentals-still-matter-1k1g)
