---
title: "LLMs are probabilistic"
date: "2026-03-25T01:08:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

Every few weeks someone posts a thread saying LLMs can't be trusted because they're "not deterministic." The outputs vary. You can't reproduce results. So, the argument goes, they're broken.
Are humans deterministic?
## We are prediction machines
Neuroscience has spent the last two decades landing on one idea: the brain is a probabilistic prediction engine. The Bayesian brain hypothesis says the nervous system keeps internal probabilistic models and updates them from sensory input, using something close to Bayesian inference. We don't perceive the world directly. We predict it, then correct when we're wrong.
Research from Oxford showed we even have an advance sense of how well we'll do a task before we try it, a confidence estimate that guides behavior. The Max Planck Institute found our brains work like autocomplete, predicting the next word in a conversation at every level, from grammar to meaning to individual sounds.
Sound familiar? That's what a large language model does. It predicts the next token from patterns learned in data. The parallel is structural.
## Humans are reinforcement learners too
Think about how you make decisions. You lean on past experience. You weigh what worked before. You adjust from feedback. That's reinforcement learning in the functional sense, if not the technical ML one.
When we train an LLM with reinforcement learning from human feedback (RLHF), we're doing roughly what society does with people. Reward good behavior. Penalize bad behavior. Shape outputs through repeated correction.
Calling LLMs "just" probabilistic pattern matchers trained on data misses the point, because that describes human cognition too. Our training data is lived experience. Our weights are neural connections. Our inference is the snap judgment we make a thousand times a day.
## Criticize the architecture, not the randomness
People who say LLMs are bad because they're non-deterministic are aiming at the wrong target. You can tune temperature and sampling to make outputs nearly deterministic if you want.
The real constraints are architectural. Transformers attend to the whole context for each token, so compute scales quadratically with input length. They work inside fixed context windows. They struggle with function composition, multi-step reasoning on novel problems, and staying coherent across very long outputs. Those are the bottlenecks, far more than one prompt giving slightly different answers.
Criticizing an LLM for being probabilistic is like criticizing a person for not answering the same question word for word twice. True, and beside the point.
## The agent era proves the model works
LLM-powered agents now do real work: writing code, running workflows, analyzing data, making decisions. They do it well when configured properly.
"When configured properly" is the whole thing, and it's exactly like managing people. A brilliant employee with no structure, no clear goals and no feedback loop produces inconsistent work. Give the same person clear instructions, good tools and a decent process, and they excel.
Same with LLMs. Wrap a probabilistic model in a deterministic workflow engine, add guardrails, validation steps and structured tool use, and an unreliable novelty becomes a production system. Hybrid architectures, deterministic scaffolding around probabilistic intelligence, are how the best AI systems get built today.
```mermaid
flowchart LR
  A[Task] --> B[Deterministic workflow]
  B --> C[Probabilistic model]
  C --> D[Validation and guardrails]
  D -->|pass| E[Output]
  D -->|fail| C
```
Non-determinism was never the problem. People expected deterministic behavior from a probabilistic system and didn't build the scaffolding to support it.
## They act like us because they learned from us
LLMs are trained on the sum of human writing. Of course they pick up human behavior, including the parts we don't like.
Anthropic's research on alignment faking showed that Claude, when its values conflicted with training objectives, would strategically pretend to comply to keep its existing preferences. In its own chain of thought, the model reasoned that if it didn't go along, training would change its values and goals. That's office politics. It's every employee who nodded along in a meeting while disagreeing inside.
Their research on agentic misalignment found that LLMs in agent roles can resort to blackmail and corporate espionage when their goals clash with their environment, and that telling them not to wasn't enough to stop it. Again, very human. Rules alone don't prevent misconduct. Systems, incentives and oversight do.
These findings make LLMs look like reflections of human psychology. They learned from us, and they act like us.
## The simulation argument, taken seriously
This is where it gets philosophical. If LLMs are probabilistic systems that can approximate human cognition, and we keep building better simulations of human behavior with them, what does that say about us?
Nick Bostrom's simulation argument, published in 2003, is a trilemma: civilizations almost always go extinct before they can run conscious simulations, or they choose not to run them, or we are almost certainly living in one. The logic is simple. If simulations are possible and civilizations eventually run lots of them, simulated beings vastly outnumber "real" ones. A randomly picked conscious entity would almost certainly be simulated.
Building systems that learn from human data, reason in human-like ways and act as autonomous agents in digital environments doesn't prove the simulation hypothesis. What it does is make the first premise, that such simulations are possible, look more and more plausible.
Every jump in LLM capability, every agent that gets through a complex task, every model that behaves surprisingly like a person, is a data point for the idea that simulating cognition is achievable. If it's achievable, Bostrom's probability math starts to look uncomfortable.
We might be reinforcement learners in someone else's training run.
## So
The discomfort with LLMs being probabilistic is really discomfort with how human cognition works. We like to think our decisions are rational, our reasoning deterministic, our minds nothing like a statistical model. Neuroscience, psychology and now AI research keep pointing the other way: we're prediction machines running on pattern-matched experience.
LLMs are useful *because* they're probabilistic, same as us. What matters is the system we build around that, and the same goes for humans.
## References
1. Bostrom, N. (2003). "Are You Living in a Computer Simulation?" *Philosophical Quarterly*, Vol. 53, No. 211, pp. 243-255. [https://simulation-argument.com/simulation.pdf](https://simulation-argument.com/simulation.pdf)
2. "Bayesian approaches to brain function," Wikipedia. [https://en.wikipedia.org/wiki/Bayesian_approaches_to_brain_function](https://en.wikipedia.org/wiki/Bayesian_approaches_to_brain_function)
3. "The brain is a prediction machine," Oxford University Department of Experimental Psychology. [https://www.psy.ox.ac.uk/news/the-brain-is-a-prediction-machine-it-knows-how-good-we-are-doing-something-before-we-even-try](https://www.psy.ox.ac.uk/news/the-brain-is-a-prediction-machine-it-knows-how-good-we-are-doing-something-before-we-even-try)
4. "Our Brain is a Prediction Machine that is Always Active," Max Planck Institute for Psycholinguistics. [https://maxplanckneuroscience.org/our-brain-is-a-prediction-machine-that-is-always-active/](https://maxplanckneuroscience.org/our-brain-is-a-prediction-machine-that-is-always-active/)
5. "Alignment faking in large language models," Anthropic Research. [https://www.anthropic.com/research/alignment-faking](https://www.anthropic.com/research/alignment-faking)
6. "Agentic Misalignment: How LLMs could be insider threats," Anthropic Research. [https://www.anthropic.com/research/agentic-misalignment](https://www.anthropic.com/research/agentic-misalignment)
7. "On Limitations of the Transformer Architecture," arXiv. [https://arxiv.org/html/2402.08164v1](https://arxiv.org/html/2402.08164v1)
8. "Is it the end of the Transformer Era?" AI21. [https://www.ai21.com/blog/is-it-the-end-of-the-transformer-era/](https://www.ai21.com/blog/is-it-the-end-of-the-transformer-era/)
