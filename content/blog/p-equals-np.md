---
title: "P = NP"
date: "2026-05-12T09:51:00.000+08:00"
lastEdited: "2026-05-11T16:03:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["LLMs","ChatGPT","Claude","Anthropic","OpenAI","Security","Privacy"]
---

Theoretical computer science has one white whale, and it's a deceptively simple question: **if you can check an answer quickly, can you also find that answer quickly?** That's the P vs NP problem. It has been open for over 50 years, it carries a \$1,000,000 bounty from the Clay Mathematics Institute, and solving it would reshape cryptography, artificial intelligence, medicine, and mathematics itself.
Here it is from scratch, no PhD required.
## What "solving" and "checking" really mean
First, what computer scientists mean by **easy** and **hard**. Not how much effort it takes a human. They mean how the time a computer needs grows as the problem gets bigger.
Sort a list of names alphabetically. With 10 names, it's fast. With 10,000 names it takes longer, but not outrageously so. The time grows at a manageable, *polynomial* rate (think $`n^2`$ or \$n log n\$). That's **polynomial time**, and it's the working definition of "efficiently solvable."
Now try every possible ordering of cities to find the shortest road trip. With 5 cities, there are 120 possible routes. With 20 cities, there are over 2 quintillion. The time **explodes** exponentially. That's the kind of problem that makes computers sweat.
## The two classes: P and NP
```mermaid
graph TD
    A["All decision problems"] --> B["NP<br>Solutions can be verified quickly"]
    B --> C["P<br>Solutions can be found quickly"]
    B --> D["NP-Complete<br>Hardest problems in NP"]
    style A fill:#f5f5f5,stroke:#ccc
    style B fill:#dbeafe,stroke:#3b82f6
    style C fill:#d1fae5,stroke:#10b981
    style D fill:#fde68a,stroke:#f59e0b
```
**P** stands for **Polynomial time**. These are problems a computer can *solve* efficiently.
**NP** stands for **Nondeterministic Polynomial time**. These are problems where, if someone hands you a proposed answer, you can *verify* it efficiently.
**Every P problem is also in NP.** If you can solve something quickly, you can obviously check it quickly too. The reverse, whether every problem that's easy to check is also easy to solve, is the million-dollar question.
<table fit-page-width="true" header-row="true">
<tr color="blue_bg">
<td>**Class**</td>
<td>**What it means**</td>
<td>**Example**</td>
</tr>
<tr>
<td>**P**</td>
<td>Can be *solved* in polynomial time</td>
<td>Sorting a list, finding the shortest path in a GPS</td>
</tr>
<tr>
<td>**NP**</td>
<td>A proposed solution can be *verified* in polynomial time</td>
<td>Sudoku: hard to solve, easy to check if a completed grid is correct</td>
</tr>
<tr>
<td>**NP-Complete**</td>
<td>The hardest problems in NP, every NP problem can be transformed into one of these</td>
<td>The Travelling Salesman Problem, Boolean Satisfiability (SAT)</td>
</tr>
<tr>
<td>**NP-Hard**</td>
<td>At least as hard as NP-Complete, but solutions may not even be verifiable quickly</td>
<td>The Halting Problem</td>
</tr>
</table>
## A real-world analogy: the jigsaw puzzle
Think of a massive jigsaw puzzle with a million pieces.
- **Checking** a completed puzzle is easy. You look at it and confirm every piece fits. That's polynomial time verification, so the problem is in **NP**.
- **Solving** the puzzle from a pile of loose pieces? Nobody knows a shortcut. You might have to try an astronomical number of combinations. If no polynomial-time method exists for solving it, then the problem is in **NP but not in P**.
So P vs NP asks: **does a clever shortcut always exist, even if we haven't found it yet?**
## What is a proof, and why does it matter here?
In mathematics, a **proof** is a chain of logical steps from accepted truths (axioms) to a conclusion, with absolute certainty. Not a simulation, not a strong hunch, not a statistical argument. Airtight.
To settle P vs NP, you'd have to either:
1. **Prove P = NP**: show that every problem whose solution can be checked quickly can also be *solved* quickly. This would require producing a polynomial-time algorithm for an NP-Complete problem (since all NP problems reduce to NP-Complete ones).
2. **Prove P ≠ NP**: show that no such algorithm can possibly exist for at least one NP problem. That means proving a *negative*, which is notoriously hard. You're not saying "we haven't found it yet." You're saying "it's impossible."
Most computer scientists believe P ≠ NP (in a famous 2002 poll, 61 out of 70 researchers did), but belief is not proof.
## Why hasn't anyone solved it?
The difficulty is in the proof itself.
### Proving P = NP would require a breakthrough algorithm
To show P = NP, someone has to find an efficient algorithm for any NP-Complete problem. Decades of work by the best people in the field have produced nothing of the sort for the Travelling Salesman Problem, Boolean Satisfiability, or graph colouring.
### Proving P ≠ NP means proving impossibility
This is even harder. You'd have to show that out of an *infinite* number of possible algorithms, not one could solve an NP-Complete problem efficiently. Several promising techniques have been tried, and each hit a wall:
<table fit-page-width="true" header-row="true">
<tr color="orange_bg">
<td>**Proof technique**</td>
<td>**Why it failed**</td>
</tr>
<tr>
<td>Diagonalization</td>
<td>Can separate some complexity classes, but Baker, Gill, and Solovay (1975) showed it cannot resolve P vs NP because it "relativizes," meaning it gives contradictory results depending on the oracle used</td>
</tr>
<tr>
<td>Circuit complexity</td>
<td>Early successes in proving lower bounds for restricted circuit models, but progress stalled for unrestricted circuits</td>
</tr>
<tr>
<td>Natural proofs</td>
<td>Razborov and Rudich (1997) showed that a broad class of proof strategies ("natural proofs") cannot work if certain cryptographic assumptions hold</td>
</tr>
<tr>
<td>Algebrization</td>
<td>Aaronson and Wigderson (2009) extended the relativization barrier, showing that even algebraic techniques hit a wall</td>
</tr>
</table>
Every major approach has stalled. The problem seems to need a new kind of mathematical reasoning altogether.
## Can AI solve it?
Fair question with ChatGPT, Claude, and other large language models everywhere. Short answer: **no.**
Large language models predict the next most likely token based on patterns in training data. They're very good at summarizing, explaining, and even writing code. But they don't *reason* in the mathematical sense. They don't build proofs from axioms, and they don't explore new mathematical structures.
Ask ChatGPT or Claude to "prove P = NP" and you'll get something that *looks* plausible but has logical gaps, circular reasoning, or outright errors. These models are sophisticated pattern matchers, not theorem provers.
AI *is* being used as a tool to help mathematicians, though. Projects like DeepMind's AlphaProof and Meta's formal verification tools can check proofs and explore candidate approaches. Coming up with the core insight to settle P vs NP is still a human (or perhaps superhuman) job.
```mermaid
graph LR
    A["Ask AI to<br>solve P vs NP"] --> B{"Does the AI<br>construct a<br>formal proof?"}
    B -- "No" --> C["It's pattern matching,<br>not proving"]
    B -- "Yes (hypothetically)" --> D{"Can it be<br>verified by<br>mathematicians?"}
    D -- "No" --> E["Not a valid proof"]
    D -- "Yes" --> F["Revolutionary<br>breakthrough 🎉"]
    style C fill:#fee2e2,stroke:#ef4444
    style E fill:#fee2e2,stroke:#ef4444
    style F fill:#d1fae5,stroke:#10b981
```
## What would happen if someone solved it?
Huge consequences either way.
### If P = NP
- **Cryptography collapses.** Most encryption (RSA, elliptic curve) assumes certain problems (like factoring large numbers) are hard to solve but easy to verify. If P = NP, efficient algorithms would exist to break almost all current encryption.
- **Drug discovery speeds up.** Protein folding, molecular simulation, and other combinatorial biology problems could be solved efficiently.
- **Optimization changes completely.** Logistics, scheduling, resource allocation, basically every hard optimization problem in industry becomes tractable.
- **Mathematics itself changes.** Finding proofs becomes as easy as checking them, so computers could, in theory, prove any provable theorem efficiently.
### If P ≠ NP (the widely expected answer)
- **Cryptography is on solid ground.** We'd have formal proof that certain problems are hard, giving encryption a mathematical foundation instead of "nobody's broken it yet."
- **Hard problems stay hard.** We'd know for sure that some problems can't be solved efficiently, which pushes researchers toward approximation algorithms and heuristics.
## The big picture
```mermaid
graph TD
    subgraph "The million-dollar question"
        Q["Does P = NP?"]
        Q --> Y["P = NP<br>Easy to check = Easy to solve"]
        Q --> N["P ≠ NP<br>Some problems are fundamentally harder to solve than to check"]
        Q --> U["Undecidable?<br>Some researchers speculate it may be independent of standard axioms"]
    end
    style Q fill:#f3f4f6,stroke:#6b7280
    style Y fill:#dbeafe,stroke:#3b82f6
    style N fill:#d1fae5,stroke:#10b981
    style U fill:#ede9fe,stroke:#8b5cf6
```
P vs NP is rare: simple to state, and it has beaten every attempt so far. It sits where mathematics, philosophy, and computer science meet, and it touches questions about creativity, proof, and computation.
For now it's still open. I like that. A child can understand the question, and nobody alive can answer it.
If you ever solve it, there's a million dollars and a permanent place in history waiting for you.
## References
1. Cook, S. (1971). "The Complexity of Theorem-Proving Procedures." *Proceedings of the Third Annual ACM Symposium on Theory of Computing*. [https://dl.acm.org/doi/10.1145/800157.805047](https://dl.acm.org/doi/10.1145/800157.805047)
2. Clay Mathematics Institute. "P vs NP Problem." [https://www.claymath.org/millennium-problems/p-vs-np-problem](https://www.claymath.org/millennium-problems/p-vs-np-problem)
3. Baker, T., Gill, J., Solovay, R. (1975). "Relativizations of the P =? NP Question." *SIAM Journal on Computing*, 4(4), 431–442.
4. Razborov, A., Rudich, S. (1997). "Natural Proofs." *Journal of Computer and System Sciences*, 55(1), 24–35.
5. Aaronson, S., Wigderson, A. (2009). "Algebrization: A New Barrier in Complexity Theory." *ACM Transactions on Computation Theory*, 1(1), 1–54.
6. Gasarch, W. (2002). "The P=?NP Poll." *SIGACT News*, 33(2), 34–47.
7. MIT News. "Explained: P vs. NP." [https://news.mit.edu/2009/explainer-pnp](https://news.mit.edu/2009/explainer-pnp)
8. Fortnow, L. (2021). "Fifty Years of P vs. NP and the Possibility of the Impossible." *Communications of the ACM*, 64(1).
