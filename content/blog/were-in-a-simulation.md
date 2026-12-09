---
title: "We’re in a simulation"
date: "2026-03-13T17:22:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

Every so often I come across a fact about the universe that stops me. Not strange the way quantum mechanics is strange, but strange because it feels *engineered*. Like a constraint someone put into a system to keep it running smoothly.
The more I look, the more of them I find. Once you see the pattern, it's hard to unsee.
## The speed of light is suspiciously like a frame rate cap
The speed of light is constant. Not just fast, *invariant*. However fast you're moving, whatever your frame of reference, light in a vacuum always travels at 299,792,458 meters per second. Einstein showed this with special relativity, and over a century of experiments have confirmed it.
That's weird.
In everyday life, speed is relative. Throw a ball forward on a train and it moves faster relative to the ground than relative to you. Light doesn't work like that. It's as if the universe has a hard limit built into its physics, a maximum processing speed nothing can beat.
If you've played video games, you know what that looks like: a system with limited computing resources. The speed of light acts like a GPU clock speed, the upper bound on how fast information can move through the simulation. Houman Owhadi, a computational mathematician at Caltech, has pointed out that a simulation with infinite computing power would be undetectable. But one with *finite* resources should show exactly these kinds of hard limits.
It goes further. The speed of light is built into spacetime itself. It governs how time dilates, how mass increases as you approach it, how energy and matter relate through \$E = mc\^2\$. It's the universe's most basic constraint, not some minor parameter.
## Quantum mechanics only renders what you're looking at
The double-slit experiment is one of the most famous and unsettling experiments in physics. Fire single particles (electrons, photons, atoms) through two slits and they form an interference pattern on the other side, as if each one went through *both* slits at once as a wave. Put a detector in place to see which slit each particle uses, and the interference pattern disappears. The particle behaves like a particle.
That's the observer effect, and it's repeatable and well documented. In 2025, an MIT team led by Wolfgang Ketterle stripped the experiment down to its quantum essentials and confirmed the effect still holds.
Now look at it like a programmer. If you were building a simulation and wanted to save processing power, what would you do? Only render things when someone looks at them. You wouldn't compute the exact state of every particle in the universe all the time. You'd keep things in a fuzzy, probabilistic, low-res state until an observation forces a definite result.
That's *exactly* what quantum mechanics does. Particles exist as probability waves, described by the wave function, until a measurement collapses them into one state. Lazy evaluation. Render on demand.
## Dark matter and dark energy are the universe's missing source code
We can observe about 5% of the universe. The rest is dark matter (roughly 27%) and dark energy (roughly 68%). We've never directly detected either. We only know they're there because without them the maths breaks.

```mermaid
pie title "What the universe is made of"
  "Observable matter" : 5
  "Dark matter" : 27
  "Dark energy" : 68
```

Dark matter was proposed because galaxies spin too fast. Without some unseen mass holding them together, they'd fly apart. Dark energy was proposed because the universe's expansion is speeding up, which normal gravity says shouldn't happen.
Decades of experiments have failed to directly detect dark matter particles. Particle physics' "nightmare scenario," where dark matter exists but interacts so weakly with normal matter that we may never catch it, looks more likely than ever.
Through a simulation lens, dark matter and dark energy look like the parameters you can't access. Hidden variables in the engine. Backend infrastructure that makes the visible universe behave without ever being visible itself. If you needed certain gravitational behaviour in a simulation, you might hard-code background forces instead of simulating every particle. The people inside would see the effects and never find the source.
## Laplace's demon and the determinism question
In 1814, Pierre-Simon Laplace proposed a thought experiment. Imagine an intellect big enough to know the position and momentum of every particle in the universe. That being, now called Laplace's demon, could in principle calculate the universe's entire future and past from a single snapshot. The universe would be fully deterministic.
Quantum mechanics seemed to kill the idea. Heisenberg's uncertainty principle says we can't know a particle's exact position and momentum at the same time. Randomness seems built into reality.
If we're in a simulation, the randomness might not be random. It could be pseudorandom, generated by an algorithm, like the "random" numbers in every computer program. The operators would know the seed. From inside, the randomness looks real. From outside, Laplace's demon is just the sysadmin reading the logs.
It doesn't matter that *we* can't see all the variables. What matters is whether something *outside the system* can. And if our universe runs on something, there's an outside by definition.
## String theory's extra dimensions look a lot like hidden configuration
String theory says the basic building blocks of the universe aren't point particles but tiny vibrating strings of energy. For the maths to work, the strings need to vibrate in 10 or 11 dimensions, far more than the three of space and one of time that we experience.
Where are the extra ones? The standard answer is that they're "compactified," curled up too small to detect. They exist, but we can't reach them at our scale.
In computing terms, hidden dimensions that shape what we observe but can't be measured sound like configuration parameters. The settings file you can't open. The layers of the stack you don't have permission to see. The physics we observe is the *output* of processes in dimensions we can't probe.
String theory is unproven. No experiment has confirmed it. But it's at least suggestive that our best candidate for a theory of everything needs hidden dimensions we can never access.
## The Planck scale is suspiciously like a pixel size
Physics has a smallest meaningful length: the Planck length, roughly $`1.6 \times 10^{-35}`$ meters. Below it, current physics breaks down completely. Space and time as we know them stop making sense.
There's also a Planck time, about $`5.4 \times 10^{-44}`$ seconds, the smallest meaningful unit of time.
These are theoretical limits, not only measurement ones. At the smallest scales the universe seems *discrete*, not infinitely smooth. Like pixels on a screen or clock ticks in a processor, there seems to be a minimum resolution below which reality doesn't go.
Some physicists working on quantum gravity, especially in loop quantum gravity and causal set theory, have proposed that spacetime itself is emergent rather than fundamental. The smooth space we experience comes from discrete structures underneath, the way a smooth image on a screen comes from individual pixels.
## The mathematical elegance problem
The universe is unreasonably well described by maths. Physicist Eugene Wigner famously called it "the unreasonable effectiveness of mathematics in the natural sciences." Physical laws are clean, elegant equations. The fine structure constant, the cosmological constant, the ratios between the fundamental forces are all precise values that, nudged even slightly, would make complex structures (and life) impossible.
People have offered lots of answers to this "fine-tuning problem," from the multiverse to the anthropic principle. There's a simpler one: the values are set that way because someone set them. They're input parameters, tuned so the output works, like in any well-designed system.
## We're already putting brains into simulations
Everything above is speculative. Interesting, but speculative. What's harder to wave away is that we're already doing this to other things.
In February 2026, an Australian biotech firm called Cortical Labs grew around 200,000 human neurons on a microelectrode array and taught them to play *Doom*. Badly, but recognisably. The team turned the game's visuals into electrical stimulation patterns and mapped different firing patterns to in-game actions: moving, turning, shooting. The neurons responded in real time and adapted as they got feedback. The whole thing took less than a week. A few years earlier, the same lab got 800,000 neurons to play Pong, and that took 18 months. The learning curve is getting steeper.
Then in March 2026, Eon Systems went further. Using the FlyWire connectome, a complete wiring diagram of the adult fruit fly brain with over 125,000 neurons and 50 million synaptic connections, they hooked a whole-brain emulation up to a virtual fly body running in MuJoCo, a physics simulation engine. That closed the sensorimotor loop: sensory input comes in, neural activity runs through the full connectome, motor commands go out, and a physically simulated body acts on them. The virtual fly "sees" its world, processes it through its emulated brain, moves, and gets new sensory input from moving. Perception to action and back, all on a computer.
Right now we're taking biological neural architectures and putting them inside digital environments. We're giving brains bodies that exist only in code. The fly doesn't know it's in MuJoCo. The neurons on the chip don't know they're playing a game from 1993.
If we can do this to a fly brain in 2026, what does a civilisation with a thousand more years of compute do to a human one?
## The counterarguments
In November 2025, UBC Okanagan researchers published a mathematical argument based on Gödel's incompleteness theorem, claiming to show the universe *cannot* be simulated. It rests on the idea that reality needs "non-algorithmic understanding" that no computation can reproduce.
That's a real challenge. But it assumes we know the computational limits of whatever is running the simulation. Gödel's theorem applies to formal systems, and the simulation's substrate might not follow the same logic as the systems inside it. We'd be judging the hardware by the rules of the software.
Franco Vazza, an astrophysicist at the University of Bologna, has argued that the computing requirements make a simulation close to impossible. Again, that assumes the creators are bound by physics as we know it.
Nick Bostrom's 2003 trilemma is still the cleanest framing. At least one of these is true: (1) civilisations almost always go extinct before they can run simulations, (2) technologically mature civilisations have basically no interest in running them, or (3) we are almost certainly in one. Reject the first two and you land on the third.
## So what if it's true?
If we're in a simulation, what changes? Practically, nothing. Coffee tastes the same. Your relationships are still real to you. Suffering is still suffering.
Philosophically, a lot changes. There's a deeper layer to reality. The laws of physics are design choices, not fundamental truths. Questions like "why is there something rather than nothing?" and "why these constants and not others?" have answers, even if we can't reach them from in here.
The speed of light is the frame rate. Quantum mechanics is lazy rendering. Dark matter is the backend. The Planck scale is the pixel grid. Laplace's demon is someone with root access.
I can't prove any of this. But the metaphors are getting uncomfortably precise.
## References
1. Bostrom, N., "Are You Living in a Computer Simulation?," *Philosophical Quarterly* (2003), Vol. 53, No. 211, pp. 243-255. [https://simulation-argument.com/simulation.pdf](https://simulation-argument.com/simulation.pdf)
2. Owhadi, H., quoted in "Do We Live in a Simulation? Chances Are about 50-50," *Scientific American* (2020). [https://www.scientificamerican.com/article/do-we-live-in-a-simulation-chances-are-about-50-50/](https://www.scientificamerican.com/article/do-we-live-in-a-simulation-chances-are-about-50-50/)
3. MIT News, "Famous double-slit experiment holds up when stripped to its quantum essentials" (July 2025). [https://news.mit.edu/2025/famous-double-slit-experiment-holds-when-stripped-to-quantum-essentials-0728](https://news.mit.edu/2025/famous-double-slit-experiment-holds-when-stripped-to-quantum-essentials-0728)
4. NASA Science, "Dark Matter." [https://science.nasa.gov/dark-matter/](https://science.nasa.gov/dark-matter/)
5. Vopson, M., cited in "A Scientist Says He Has the Evidence That We Live in a Simulation," *Popular Mechanics*. [https://www.popularmechanics.com/science/environment/a70594935/simulation-theory-new-physics-law-of-infodynamics/](https://www.popularmechanics.com/science/environment/a70594935/simulation-theory-new-physics-law-of-infodynamics/)
6. Laplace, P.-S., *A Philosophical Essay on Probabilities* (1814). [https://en.wikipedia.org/wiki/Laplace%27s_demon](https://en.wikipedia.org/wiki/Laplace%27s_demon)
7. Wigner, E., "The Unreasonable Effectiveness of Mathematics in the Natural Sciences," *Communications in Pure and Applied Mathematics* (1960), Vol. 13, No. 1.
8. UBC Okanagan, "Physicists prove the Universe isn't a simulation" (November 2025). [https://www.sciencedaily.com/releases/2025/11/251110021052.htm](https://www.sciencedaily.com/releases/2025/11/251110021052.htm)
9. Vazza, F., cited in "Are we living in a simulation? This experiment could tell us," *New Scientist* (2025). [https://www.newscientist.com/article/2503844-are-we-living-in-a-simulation-this-experiment-could-tell-us/](https://www.newscientist.com/article/2503844-are-we-living-in-a-simulation-this-experiment-could-tell-us/)
10. Silas, E., "Observing The Universe Really Does Change The Outcome, And This Experiment Shows How," *Forbes* (2020). [https://www.forbes.com/sites/startswithabang/2020/05/26/observing-the-universe-really-does-change-the-outcome-and-this-experiment-shows-how/](https://www.forbes.com/sites/startswithabang/2020/05/26/observing-the-universe-really-does-change-the-outcome-and-this-experiment-shows-how/)
11. Wilkins, A., "Human brain cells on a chip learned to play Doom in a week," *New Scientist* (February 2026). [https://www.newscientist.com/article/2517389-human-brain-cells-on-a-chip-learned-to-play-doom-in-a-week/](https://www.newscientist.com/article/2517389-human-brain-cells-on-a-chip-learned-to-play-doom-in-a-week/)
12. Eon Systems, "How the Eon Team Produced a Virtual Embodied Fly" (March 2026). [https://eon.systems/updates/embodied-brain-emulation](https://eon.systems/updates/embodied-brain-emulation)
13. Sanders, R., "Researchers simulate an entire fly brain on a laptop. Is a human brain next?," *Berkeley News* (October 2024). [https://news.berkeley.edu/2024/10/02/researchers-simulate-an-entire-fly-brain-on-a-laptop-is-a-human-brain-next/](https://news.berkeley.edu/2024/10/02/researchers-simulate-an-entire-fly-brain-on-a-laptop-is-a-human-brain-next/)
