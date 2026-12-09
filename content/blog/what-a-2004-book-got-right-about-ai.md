---
title: "What a 2004 book got right about AI"
date: "2026-04-28T22:42:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: ["Models","LLMs","Memory","Agents","Meta","Open Source"]
---

In 2004, Jeff Hawkins published *On Intelligence*, a book arguing the whole AI field was heading the wrong way. Neural networks were in a relative winter back then, deep learning hadn't taken off, and most AI research tried to make machines mimic human behaviour without understanding how the brain works. Hawkins, better known as the creator of the PalmPilot, had a different plan: work out how the neocortex works first, then build machines that think the same way.
Twenty years on, AI looks nothing like what most people in 2004 pictured. Large language models write coherent text, diffusion models make photorealistic images, and reinforcement learning agents master complex games. Still, a lot of Hawkins' core ideas have held up well, even though the field got there by a completely different route.
## The memory-prediction framework
The core argument of *On Intelligence* sounds simple: **the brain is a prediction machine**. The neocortex doesn't just react to stimuli. It constantly predicts what it expects to see, hear and feel next, then checks those predictions against reality. When a prediction fails, the mismatch is what grabs your attention.
Hawkins called this the *memory-prediction framework*. The neocortex stores sequences of patterns in a hierarchy. Lower levels handle fine detail (edges, phonemes). Higher levels handle more abstract things (faces, words, ideas). Information goes both ways: sensory data flows up, predictions flow down.
None of this was entirely new in neuroscience. Hawkins' bold move was claiming that this one mechanism, hierarchical prediction, was the *core* of intelligence. Not logic, not symbolic reasoning, not behaviour. Prediction.
## What the book got right
### Prediction as a unifying principle
The case for a predicting brain has only got stronger. Predictive coding, a closely related theory, is now one of the busiest research areas in neuroscience. Studies in 2024 and 2025 keep backing the idea that sensory cortices send predictions down and mostly pass prediction errors up the hierarchy. Harvard researchers published findings in early 2026 showing predictive coding of reward signals in the hippocampus, which pushes the framework past sensory processing into motivation and decision-making.
The AI parallel is hard to miss. Transformers, the architecture behind GPT and similar models, are next-token prediction machines. They learn to predict what comes next in a sequence, and that simple objective produces very capable systems. Hawkins said in 2004 that prediction was the key to intelligence. Language models trained on next-token prediction are probably the strongest, if unexpected, proof he was onto something.
### The importance of world models
Hawkins insisted real intelligence needs an internal model of the world, not just learned input-output mappings. The brain doesn't just recognise a coffee cup. It knows how a cup feels from different angles, predicts what happens when you tilt it, and understands the coffee inside is liquid.
That idea is back in a big way. Yann LeCun, Meta's chief AI scientist, has been pushing "world models" as the missing piece in current AI. His argument: LLMs are fluent but don't really understand the world, because they have no grounded, structured picture of how things work. They predict tokens, not physics.
Hawkins would probably agree, while pointing out he said much the same thing twenty years earlier.
### Learning from sequences, not labeled datasets
*On Intelligence* stressed that the brain learns from continuous streams of sensory data, not neatly labelled examples. The neocortex finds structure in sequences over time without a teacher telling it what's what.
That maps straight onto self-supervised learning, now the dominant approach in AI. GPT-style models learn from unlabelled text. Vision transformers learn from unlabelled images with techniques like masked autoencoders. The field has mostly left behind the supervised learning that ruled when Hawkins was writing and moved toward exactly the kind of unsupervised, sequence-based learning he argued for.
## What the book missed
### Scale and gradient descent work
Hawkins was skeptical of artificial neural networks. He said they were biologically unrealistic and limited. In 2004 that seemed fair. Neural nets back then were small, brittle and not very useful.
What he didn't see coming was that scaling up these "wrong" architectures, with huge datasets and better training, would produce extremely capable systems. Deep learning doesn't work like the brain, but it works. The transformer looks nothing like cortical columns, yet it writes essays, generates code and reasons about new problems.
So there may be more than one road to capable AI, not just the brain-inspired one.
### Reward, motivation, and goals
*On Intelligence* is almost all about the neocortex and mostly ignores the subcortical systems behind motivation, emotion and reward-seeking. The book says little about *why* an intelligent system would do anything at all.
Modern AI tackles this with reinforcement learning and reward modelling. AlphaGo and RLHF-tuned language models get their purposeful behaviour from explicit reward signals. How to give AI goals, and how to make those goals safe, is now one of the field's central problems. Hawkins' framework, elegant as it is, doesn't touch it.
### Language and abstract reasoning
The memory-prediction framework works nicely for sensory processing and pattern recognition. But *On Intelligence* is vague about how the same mechanism handles language, maths or abstract reasoning. Hawkins hints that these are "just more prediction" without giving a convincing account of how.
Funny enough, that's where modern AI has made its most visible progress. LLMs handle language, logic and abstraction well, using an architecture Hawkins would probably call brainless.
## From On Intelligence to A Thousand Brains
Hawkins kept going after 2004. He continued the research at Numenta, the company he founded to pursue brain-inspired AI. In 2021 he published *A Thousand Brains: A New Theory of Intelligence*, which updated his ideas a lot.
The main idea of the Thousand Brains Theory is that the neocortex doesn't build one model of each object. Every cortical column (there are roughly 150,000) builds its own complete model using grid cell-like reference frames. The brain then reaches consensus across those thousands of models by voting. It's a massively parallel, redundant system, very different from how deep learning networks work.
In late 2024, Hawkins and his team released a white paper on the Thousand Brains Project, an open-source effort to build AI on these neocortical principles, funded by the Gates Foundation. The goal is sensorimotor agents that learn by interacting with their environment, the way a child does, instead of passively consuming training data.
## Two paths forward
So there's a tension. The dominant approach, deep learning, wins through scale, data and gradient descent. It produces useful systems that probably don't "understand" anything in Hawkins' sense. His brain-inspired approach is more principled in theory but hasn't produced anything that competes on practical benchmarks yet.
The two don't have to fight. Some of the most promising recent work sits between them. Predictive coding algorithms applied to deep neural networks have been shown to produce more brain-like representations. People are analysing transformers in terms of memory and prediction. The lines are blurring.
What Hawkins got right in 2004 was the question. He asked *what is intelligence, really?* and argued you can't build intelligent machines without answering it first. Twenty years later we have very capable AI systems and still can't say whether they're intelligent or very good at pattern matching.
## References
1. Hawkins, J. & Blakeslee, S. (2004). *On Intelligence*. Times Books.
2. Hawkins, J. (2021). *A Thousand Brains: A New Theory of Intelligence*. Basic Books.
3. Hawkins, J. et al. (2024). "The Thousand Brains Project: A New Paradigm for Sensorimotor Intelligence." [arXiv:2412.18354](https://arxiv.org/abs/2412.18354).
4. Masood, A. "Hierarchical Temporal Memory in Context, A Critical Reappraisal of Hawkins' On Intelligence." [Medium](https://medium.com/@adnanmasood/hierarchical-temporal-memory-in-context-a-critical-reappraisal-of-hawkins-on-intelligence-d9232e123634).
5. Meng et al. (2025). "Duet model of predictive coding unifies diverse neuroscience experimental protocols." [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC12338523/).
6. Harvard CBS (2026). "Predictive coding of reward in the hippocampus." [Harvard CBS](https://cbs.fas.harvard.edu/2026/01/14/predictive-coding-of-reward-in-the-hippocampus/).
7. Parr, T. et al. (2025). "Beyond Markov: Transformers, memory, and attention." [Taylor & Francis](https://www.tandfonline.com/doi/full/10.1080/17588928.2025.2484485).
8. Numenta. "On Intelligence (Book) by Jeff Hawkins." [Numenta](https://www.numenta.com/resources/books/on-intelligence-book-by-jeff-hawkins/).
9. IEEE Spectrum. "Jeff Hawkins Announces the Thousand Brains Project for AI." [IEEE Spectrum](https://spectrum.ieee.org/jeff-hawkins).
