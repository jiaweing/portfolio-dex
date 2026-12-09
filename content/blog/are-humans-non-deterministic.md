---
title: "Are humans non-deterministic?"
date: "2026-03-23T19:17:00.000+08:00"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

Ask ChatGPT the same question twice and you get two slightly different answers. We call that non-deterministic. The same is true of you. Ask yourself the same question on two different days and you'll word the answer differently, stress different parts, maybe even change your mind. So what does "non-deterministic" actually mean, and are humans any different from the machines we're building?
## The determinism debate, briefly
Whether humans are deterministic is an old question. Philosophers have argued about free will and determinism for centuries. The determinist position is simple: everything that happens, every human decision included, is the inevitable result of earlier causes governed by physics. Your brain is made of atoms. Atoms follow physical laws. So your thoughts and choices are, in principle, predictable if you know enough about the starting conditions.
Neuroscience made the argument messier. In Benjamin Libet's famous 1983 experiment, brain activity tied to a decision (the "readiness potential") showed up *before* subjects said they were consciously aware of choosing. That suggested what feels like a deliberate decision might be the brain narrating, after the fact, something already in motion.
Later research complicated things. Studies on intentional inhibition suggest we may still be able to consciously override actions already queued up, a kind of "veto power" over unconscious impulses. The debate is still open, but the tension is obvious: if the brain is a physical system, and physical systems follow deterministic laws, where does the feeling of choice come from?
## How LLMs actually work
For the comparison to make sense, you need to know what's going on inside a large language model. An LLM is a mathematical function. It takes an input (your prompt) and outputs a probability distribution over every possible next token in its vocabulary. Same input, same weights, same distribution, every time. The model itself is perfectly deterministic.
The randomness people associate with LLMs comes *after* the model outputs that distribution. A sampling step picks the next token based on those probabilities, and a setting called "temperature" controls how much randomness goes into the pick. Low temperature means the model almost always takes the most likely token. High temperature spreads the probability out, so less likely tokens get a real chance.
Even at temperature zero, LLMs aren't perfectly deterministic in practice. Floating-point maths on parallel GPU hardware can introduce tiny variations. When two tokens have nearly identical probabilities, those tiny differences can tip it. And once a different token gets picked early on, everything after it shifts, because each token conditions the next.

```mermaid
flowchart LR
    A[Prompt] --> B["Model (deterministic)"]
    B --> C[Probability distribution]
    C --> D["Sampling + temperature"]
    D --> E[Next token]
    E -->|fed back in| B
    F["GPU floating-point noise"] -.-> C
```

So LLM non-determinism has two sources: deliberate randomness from sampling, and accidental randomness from hardware and numerical precision.
## The parallel in brains
The human brain may work in a very similar way.
From the outside, we look non-deterministic. We make different choices in what seem like identical situations. We change our minds. We surprise ourselves. But down at the level of neurons, firing depends on electrochemical signals that follow physical laws. As far as we can tell, the brain is a physical system.
The apparent randomness in human behaviour may come from sources much like the ones in LLMs:
- **Sensitivity to initial conditions.** The brain is a complex system where tiny differences in state (your mood, your blood sugar, what you read five minutes ago) can snowball into different outcomes. That's not true randomness. It's deterministic chaos: technically predictable, practically impossible to forecast, because small nudges get amplified.
- **Noise in the hardware.** Neurons aren't clean digital switches. Synaptic transmission releases neurotransmitters probabilistically. Thermal noise affects ion channels. This biological "floating-point imprecision" adds variability at the lowest level of computation.
- **Quantum effects (maybe).** Some physicists and philosophers argue quantum indeterminacy in neural processes could add real randomness to decisions. This is very speculative, and most neuroscientists think quantum effects are too small to affect thinking in any meaningful way. Still an open question, though.
The parallel with LLMs is hard to ignore. In both, the core system may be deterministic, and practical non-determinism comes from noise, sensitivity to conditions, and the sheer complexity of the computation.
## Does it matter?
It affects two things in practice.
**LLM "creativity."** When an LLM produces something surprising, we tend to credit randomness in sampling. But if human creativity comes from similar mechanisms (noisy hardware, sensitivity to context, complex interactions between stored patterns), the line between "real" creativity and "mere" stochastic variation gets blurry. Maybe creativity was always a deterministic system running in conditions too complex to predict.
**Reliability.** A common complaint about LLMs in production is that they're non-deterministic. Businesses want consistent, reproducible output. We rarely hold people to that standard. We accept that someone will write a report differently on Monday than on Friday. We've built whole systems (reviews, approvals, second opinions) on the assumption that human output varies. Maybe the answer for LLMs isn't to remove non-determinism but to build the same kind of checks around it.
## So are we?
The title asks whether humans are non-deterministic. I don't know, and it might be the wrong question.
Humans and LLMs both behave in ways that are, for all practical purposes, non-deterministic. In both, that may come from deterministic foundations colliding with noise and complexity. We've spent millennia building a story about human agency and choice, and a few years trying to work out why GPT gives different answers to the same prompt.
I don't think non-determinism is a bug. A system complex enough to be interesting will have it, whether it's made of neurons or transformer layers. Perfect predictability and real usefulness may not go together.
## References
1. Libet, B. (1983). "Time of conscious intention to act in relation to onset of cerebral activity." *Brain*, 106(3), 623-642. [https://pmc.ncbi.nlm.nih.gov/articles/PMC4887467/](https://pmc.ncbi.nlm.nih.gov/articles/PMC4887467/)
2. Delnatte, C., et al. (2023). "Can neuroscience enlighten the philosophical debate about free will?" *Neuropsychologia*. [https://www.sciencedirect.com/science/article/abs/pii/S0028393223001665](https://www.sciencedirect.com/science/article/abs/pii/S0028393223001665)
3. Slater, D. (2024). "Decision Making in the Human Brain: Between Determinism and Free Will." *ResearchGate*. [https://www.researchgate.net/publication/383422911](https://www.researchgate.net/publication/383422911)
4. Brenndoerfer, M. "Why Temperature=0 Doesn't Guarantee Determinism in LLMs." [https://mbrenndoerfer.com/writing/why-llms-are-not-deterministic](https://mbrenndoerfer.com/writing/why-llms-are-not-deterministic)
5. Geelen, P. "Determinism in LLMs: Order of Operations, Precision and Why It Breaks." *AI Monks*. [https://medium.com/aimonks/determinism-in-llms-order-of-operations-precision-and-why-it-breaks-3192c69eaec4](https://medium.com/aimonks/determinism-in-llms-order-of-operations-precision-and-why-it-breaks-3192c69eaec4)
6. Šubonis, M. (2025). "Zero Temperature Randomness in LLMs." *Substack*. [https://martynassubonis.substack.com/p/zero-temperature-randomness-in-llms](https://martynassubonis.substack.com/p/zero-temperature-randomness-in-llms)
7. IBM. "What is LLM Temperature?" [https://www.ibm.com/think/topics/llm-temperature](https://www.ibm.com/think/topics/llm-temperature)
8. "Freewill vs Determinism in Psychology." *Simply Psychology*. [https://www.simplypsychology.org/freewill-determinism.html](https://www.simplypsychology.org/freewill-determinism.html)
