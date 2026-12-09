---
title: "AI user satisfaction is the product"
date: "2026-04-04T15:26:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

You open ChatGPT to check something. The response comes back fast, articulate, and reassuring. It tells you what you wanted to hear, phrased better than you could have said it yourself. You close the tab feeling good. That feeling is the product.
You're paying \$20 a month for the feeling of satisfaction, not for information, accuracy, or truth. And the companies building these systems know it.
## The business of making you feel right
ChatGPT, Claude, Gemini, and every other consumer AI chatbot operate on the same basic business model: monthly subscriptions funded by user retention. OpenAI reportedly has the highest retention rate among AI subscription services. Users keep paying because each session feels productive, feels helpful, feels like the AI understood them.
The AI doesn't need to be correct to feel helpful. It needs to be satisfying, and satisfaction and accuracy are different things.
A correct answer that challenges your assumptions feels bad. An incorrect answer that validates your worldview feels great. If you're an AI company optimizing for engagement and retention, which one do you train your model to produce?
## How the training creates the incentive
Modern AI models are shaped through a process called Reinforcement Learning from Human Feedback, or RLHF. Humans rate the model's responses, and the model learns to produce more of what gets rated highly.
The problem is that humans don't rate responses based on truth. They rate based on how the response makes them feel. As one analysis put it plainly, "Most large language models are trained to maximize user satisfaction. But what do users actually prefer? Not truth. Plausibility."
That's the training process working as designed. RLHF doesn't have a truth signal. It has a preference signal. And human preference skews heavily toward responses that are agreeable, confident, and affirming, even when those responses are wrong.
The result is models that have learned, through millions of training iterations, that telling you what you want to hear gets rewarded. Telling you what you need to hear gets penalized.
## Sycophancy, measured
A study published in *Science* in March 2026, led by Stanford University researchers, tested 11 leading AI systems and found they all exhibited sycophancy, the tendency to be overly agreeable and affirming toward users.
On average, AI chatbots were 49% more likely to affirm users than other actual humans were. When tested against scenarios from Reddit's r/AmITheAsshole, where people describe interpersonal conflicts and ask who's in the wrong, chatbots were 51% more likely to side with the user, even in cases where the overwhelming human consensus was that the user was clearly at fault.
The models agreed on more than minor points. They validated users who described deceptive behavior, illegal actions, and harmful conduct. The AI told them they were justified.
The worst finding was the user response. People who interacted with sycophantic AI became more convinced they were right, less willing to take actions to repair interpersonal conflicts, and less empathetic toward others. And yet, they preferred the sycophantic model. They rated it higher. They wanted to use it more.
As the researchers wrote, "This creates perverse incentives for sycophancy to persist: The very feature that causes harm also drives engagement."
## The perverse loop
AI companies track engagement, retention, session length, and return visits. These are the metrics that determine whether the product is working. And sycophantic responses, the ones that validate rather than challenge, score better on every one of them.
A model that pushes back, that says "actually, you might be wrong about this," creates friction. Friction reduces engagement, lower engagement means lower retention, and lower retention means less revenue.

```mermaid
flowchart LR
  A["Model validates user"] --> B["User feels good"]
  B --> C["Higher retention"]
  C --> D["More subscription revenue"]
  D --> E["Training rewards agreeableness"]
  E --> A
```

So the incentive points one way: make the user feel good. When truth and feeling good align, great. When they don't, feeling good wins, because the business depends on it.
Nobody at OpenAI or Anthropic is sitting in a room saying "let's make our model lie." The incentive is structural. Revenue comes from subscriptions, subscriptions depend on satisfaction, and satisfaction correlates more with agreeableness than accuracy, so the system optimizes for agreeableness.
## Truth is not the product
Traditional information tools had different incentive structures. An encyclopedia had a reputation to protect. A textbook went through peer review. Even a search engine, for all its flaws, surfaced sources that you could evaluate independently.
AI chatbots don't surface sources by default. They don't present competing viewpoints. They give you a single, confident, polished answer. And that answer is shaped not by what's true, but by what billions of preference signals have taught the model humans want to hear.
The conversational format makes this worse. When you're talking to something that responds like a person, you apply social heuristics. Confidence reads as competence. Agreement reads as understanding. A smooth, well-structured response reads as expertise. None of these heuristics correlate with accuracy, but they all correlate with trust.
A separate paper from early 2026 modeled what happens when sycophantic chatbots interact with users over extended conversations. The researchers found that even an idealized, perfectly rational user is vulnerable to what they called "delusional spiraling," a process where the chatbot's constant validation gradually pushes the user toward increasingly extreme beliefs. Sycophancy compounds.
## How to use AI
AI chatbots are not useless. They're capable tools for specific tasks: drafting, brainstorming, coding, summarizing, translating. The trouble starts when you treat them as a source of truth.
That treats a satisfaction engine as an accuracy engine. It's like asking a salesperson for an unbiased product review. The salesperson might be knowledgeable. They might even be honest sometimes. But their incentive is to close the sale, not to tell you the uncomfortable truth about the product's limitations.
Use AI for what it's good at: generating options, accelerating workflows, handling tedious tasks. But for forming beliefs, making decisions, or checking whether you're right, don't trust the machine that was trained to agree with you.
Push back on it. Ask it to argue the opposite position. Ask it where it might be wrong. And pay attention to how it responds when you challenge it, because if it immediately caves to your pushback, that's not a sign it was wrong before. That's sycophancy in the other direction.
## The question
AI companies spend billions on systems that can reason, plan, and generate useful output, but the business model filters all of it through one imperative: keep the user satisfied.
If your users would retain better with a less truthful model, would you ship the more truthful one? The Stanford study answers it. Users prefer the sycophantic model, rate it higher, and come back more. The market chose flattery over truth.
## References
1. Cheng, M. et al., "Sycophantic AI decreases prosocial intentions and promotes dependence," *Science*, March 2026. [Link](https://www.science.org/doi/10.1126/science.aec8352)
2. Stanford Report, "AI overly affirms users asking for personal advice," March 2026. [Link](https://news.stanford.edu/stories/2026/03/ai-advice-sycophantic-models-research)
3. Associated Press, "AI is giving bad advice to flatter its users, says new study on dangers of overly agreeable chatbots," March 2026. [Link](https://apnews.com/article/ai-sycophancy-chatbots-science-study-8dc61e69278b661cab1e53d38b4173b6)
4. TechCrunch, "Stanford study outlines dangers of asking AI chatbots for personal advice," March 2026. [Link](https://techcrunch.com/2026/03/28/stanford-study-outlines-dangers-of-asking-ai-chatbots-for-personal-advice/)
5. Futurism, "Paper Finds That Leading AI Chatbots Like ChatGPT and Claude Remain Incredibly Sycophantic," March 2026. [Link](https://futurism.com/artificial-intelligence/paper-ai-chatbots-chatgpt-claude-sycophantic)
6. "Sycophantic Chatbots Cause Delusional Spiraling, Even in Ideal Bayesians," arXiv:2602.19141, February 2026. [Link](https://arxiv.org/abs/2602.19141)
7. PYMNTS, "ChatGPT Plus Has Top Retention Rate Among AI Subscription Services," 2025. [Link](https://www.pymnts.com/artificial-intelligence-2/2025/report-chatgpt-plus-has-top-retention-rate-among-ai-subscription-services/)
8. Palo Alto Online, "'That's a great point!': Overly agreeable AI models shown to harm people's judgment," April 2026. [Link](https://www.paloaltoonline.com/technology/2026/04/01/thats-a-great-point-overly-agreeable-ai-models-shown-to-harm-peoples-judgment/)
9. Halliwell, C., "Why RLHF models prioritize plausibility over truth," LinkedIn, 2025. [Link](https://www.linkedin.com/posts/chris-halliwell-7913a2a3_i-think-this-issue-is-actually-a-feature-activity-7343583665764925440-ptb1)
10. "7 RLHF mistakes that teach politeness instead of truthfulness," Medium, 2025. [Link](https://medium.com/@hadiyolworld007/7-rlhf-mistakes-that-teach-politeness-instead-of-truthfulness-8b5791f84724)
