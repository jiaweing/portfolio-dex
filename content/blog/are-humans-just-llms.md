---
title: "Are humans just LLMs?"
date: "2026-04-28T00:05:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: ["LLMs","Models","Learning","Attention"]
---

One question keeps coming up in conversations about AI, and it makes engineers and philosophers equally uncomfortable: are humans really that different from large language models?
At first it sounds absurd. We have bodies, emotions, decades of lived experience. An LLM is a statistical model trained on text. But the more you learn about how the brain works, the less the comparison feels like a provocation and the more it feels like a fair question.
## The brain as a prediction machine
One of the most influential ideas in modern neuroscience is that the brain is a prediction engine. Not as a loose metaphor. It's a developed theoretical framework called predictive processing (or predictive coding), pushed by neuroscientist Karl Friston and philosopher Andy Clark, among others.
Your brain doesn't passively take in sensory input and then work out what's going on. It constantly generates predictions about what it expects to see, hear and feel, then checks them against the actual sensory signals. What reaches conscious awareness isn't raw data from the world. It's the error signal: the gap between what the brain predicted and what showed up.
Researchers at the Max Planck Institute for Psycholinguistics showed this with language. Our brains work like autocomplete, predicting the next word as we talk, read and listen. Unlike simple autocomplete, though, the brain predicts at several levels at once, from the meaning of a sentence down to individual speech sounds.
Friston's free energy principle goes further. It says minimizing prediction error (or "free energy") is the organizing principle of all brain function, and maybe of all biological systems. Perception, action, learning and attention all become different ways of shrinking the gap between what the brain expects and what it gets.
## Next-token prediction at scale
Now look at what an LLM does. It's trained on one objective: predict the next token. Given a sequence of words, what comes next? That's all.
The dismissive take is that LLMs are "just" autocomplete. They don't understand anything. They match patterns using statistics.
But train next-token prediction at huge scale, on trillions of tokens of human-written text, and something unexpected shows up. The models build internal representations that map to real concepts. They can reason about new problems, follow complex instructions, and even show behaviour that looks like theory of mind. Research from Anthropic has shown these models develop structured internal features, not just surface-level statistical correlations.
Philosophers Alex Grzankowski, Stephen Downes and Patrick Forber have argued that calling LLMs "just next token predictors" misses the point. Yes, that's the training objective. The capabilities that come out of it are far richer than the objective suggests.
## The reductionism trap
Scott Alexander put it best: calling LLMs "just" next-token predictors is like calling humans "just" survival-and-reproduction machines because that's what evolution optimized for.
In one sense we are survival-and-reproduction machines. Every mental faculty we have traces back to its effect on survival and reproduction. But nobody seriously says a mathematician working on a proof is "really just trying to have sex." The optimization objective and the capabilities it produces are different things.
Same with LLMs. Next-token prediction is the training objective. What comes out of the training (the internal representations, the apparent reasoning, the structured knowledge) can't be fully explained by pointing at the loss function and saying "it's just statistics."
Same with us. Prediction error minimization might be the brain's core operating principle. What comes out of it (consciousness, creativity, love, existential dread) isn't captured by "we're just prediction machines."
## Where the analogy holds
The structural parallels between brains and LLMs are close enough that researchers now study them side by side.
Both are prediction engines. The brain predicts sensory input. LLMs predict text. Both get better through exposure to patterns. Both build internal models of the world (or at least of the statistical regularities in their inputs). Both produce outputs that are probabilistic, not deterministic.
Research in Nature Human Behaviour found evidence of a predictive coding hierarchy in the human brain during speech processing, with different regions predicting at different levels of abstraction. That mirrors how transformer layers in LLMs build more and more abstract representations as information moves through the network.
The most provocative one: a study from PMC found that neural language models trained on a developmentally realistic amount of data (about 100 million words, roughly what a child hears in their first 10 years) can already predict human brain responses to language. Trained on similar data, the brain and the model land on similar internal solutions.
Brown University researchers found that LLMs and humans follow surprisingly similar paths when updating hypotheses on new evidence. They don't just reach the same answers. They get there in similar ways.
## Where it breaks down
The analogy has real limits, though.
First, embodiment. The brain doesn't just predict text. It predicts input across every sense (vision, touch, sound, proprioception), inside a body that moves through and acts on the world. Andy Clark's work on the predictive brain stresses that prediction and action are tangled together. We don't just model the world. We intervene in it, and our ability to act shapes our predictions. LLMs have no body, no sensory grounding, no way to act.
Second, grounding. When you read "coffee," your brain lights up networks tied to the smell, taste, warmth and ritual of coffee. An LLM handles "coffee" as a token related to other tokens. The representations might look alike in some abstract way, but they're built on completely different foundations. As Scientific American put it: "Where a human judges, a model correlates. Where a human evaluates, a model predicts. Where a human engages with the world, a model engages with a distribution of words."
Third, learning efficiency. Humans learn language from far fewer examples than LLMs need. A child doesn't need trillions of tokens to learn to talk. So the brain must bring a lot of built-in structure, what Chomsky called universal grammar and what modern cognitive science calls strong inductive biases. LLMs start closer to a blank slate and make up for it with scale.
Fourth, metacognition. Humans don't just predict. We know we're predicting. We can reflect on how we think, question our assumptions, and deliberately override our predictions. Whether LLMs have anything like that self-awareness is, to put it mildly, an open question.
## A thousand brains, not one
Jeff Hawkins' Thousand Brains Theory adds another angle. Hawkins proposes that the brain doesn't build one model of any object or concept. It builds thousands at once, using different sensory inputs and reference frames. Those models then "vote" to agree on what's being perceived.
That's a very different architecture from an LLM, which pushes information through a single pathway (with multiple attention heads, sure). The brain is massively parallel, decentralized and multi-sensory by design. Each cortical column is its own small prediction machine, and intelligence comes from them working together.
So even if prediction is the shared principle, the implementation matters a lot. The brain and the LLM might both be in the prediction business, but they run very different operations.
## What the question asks
The question cuts both ways. To diminish AI, you say LLMs are just pattern matching and humans are so much more. To diminish humans, you say we're biological prediction machines, no different in principle from a chatbot.
Both sides skip the interesting part. Prediction, building models of the world and using them to anticipate what comes next, looks like a powerful and maybe universal principle of intelligence. It shows up in brains and in transformers.
I care less about whether humans are "just" LLMs, or LLMs "just" humans, than about what the parallels between two very different systems say about intelligence. Maybe intelligence is always about prediction: build models, test them against reality, update when they fail. The brain does it with neurons and a body. LLMs do it with attention heads and text. What I'd like to know is what about prediction produces something that looks like understanding, on carbon or silicon.
## References
1. Friston, K. (2010). The free-energy principle: a unified brain theory? [Nature Reviews Neuroscience](https://www.nature.com/articles/nrn2787)
2. Clark, A. (2013). Whatever next? Predictive brains, situated agents, and the future of cognitive science. [Behavioral and Brain Sciences](https://pubmed.ncbi.nlm.nih.gov/23663408/)
3. Heilbron, M. et al. (2022). Evidence of a predictive coding hierarchy in the human brain listening to speech. [Nature Human Behaviour](https://www.nature.com/articles/s41562-022-01516-2)
4. Max Planck Institute for Psycholinguistics. (2022). Our brain is a prediction machine that is always active. [MPI News](https://www.mpi.nl/news/our-brain-prediction-machine-always-active)
5. Grzankowski, A., Downes, S. M., & Forber, P. (2024). LLMs are Not Just Next Token Predictors. [arXiv](https://arxiv.org/pdf/2408.04666)
6. Alexander, S. (2024). Next-Token Predictor Is An AI's Job, Not Its Species. [Astral Codex Ten](https://www.astralcodexten.com/p/next-token-predictor-is-an-ais-job)
7. Huff, M. et al. (2025). Judgments of learning distinguish humans from large language models. [Nature Scientific Reports](https://www.nature.com/articles/s41598-025-22290-x)
8. Tuckute, G. et al. (2024). Artificial Neural Network Language Models Predict Human Brain Responses to Language Even After a Developmentally Realistic Amount of Training. [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC11025646/)
9. Hawkins, J. (2019). The Thousand Brains Theory of Intelligence. [Numenta](https://www.numenta.com/blog/2019/01/16/the-thousand-brains-theory-of-intelligence/)
10. Ullman, S. (2025). AI and human intelligence are drastically different. [Scientific American](https://www.scientificamerican.com/article/ai-and-human-intelligence-are-drastically-different-heres-how/)
