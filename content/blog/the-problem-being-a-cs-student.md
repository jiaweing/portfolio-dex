---
title: "The problem being a CS student"
date: "2026-03-18T01:34:00.000+08:00"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

You don't notice it at first. It creeps in slowly, like a background process you never started. One day you're learning about time complexity, and the next you're standing at your front door working out how to shave two seconds off your key-to-door pipeline.
That's the problem with being a CS student. You start optimizing *everything*.
## It starts in the classroom
School trains us to think about efficiency. What's the best way to sort a list? How do you traverse a graph in the fewest steps? Can you get this O(n²) algorithm down to O(n log n)? We spend semesters learning that there's almost always a better, faster, cleaner way to do something.
Great, when you're writing code.
The problem is the mindset doesn't stay in the IDE. It leaks into real life, one micro-optimization at a time.
## The real-life optimizations nobody asked for
Some examples from my own life in Singapore.
**The disembark sequence.** Every time I park my bike and get home, I follow a fixed order of operations. Helmet off while walking. Bag unzipped before I reach the door. Keys already in hand. It's a pipeline, and I've mentally profiled it to cut every unnecessary wait state.
**The gate-and-door combo.** My condo has a fingerprint scanner at the gate and a key lock on the door. I know the exact angle to hold my finger so the scanner reads first try, and I start pulling out my door key the moment the gate clicks. Two authentication steps, zero idle time between them.
**Hanging clothes.** Sounds absurd, but I've thought about the best order for hanging laundry. Sort by type first, then hang? Or grab from the basket in sequence and hang as you go? I settled on a method that minimizes how many times I bend down to the basket. Batch processing, basically.
**Walking routes.** I know the timing of the traffic lights near my place. I adjust my walking speed, sometimes slowing down a bit, so I hit the crossing just as it turns green. Packet scheduling, but for pedestrians.
None of these change my life. Each one saves maybe a second or two. I still can't stop doing them.
## Why CS students think this way
Computer science has a concept called **computational thinking**: applying CS problem-solving techniques like decomposition, pattern recognition and algorithm design to problems outside programming. Jeannette Wing, who popularized the term, argued it's a fundamental skill for everyone, not just computer scientists.
CS students apply computational thinking to daily life, and we can't switch it off. Once you've spent enough time breaking problems into subproblems and hunting for repeatable patterns, your brain does it on autopilot. Every routine becomes a process. Every process becomes something that could, in theory, be improved.
Brian Christian and Tom Griffiths cover this really well in *Algorithms to Live By*, mapping computer science algorithms onto human decisions, from finding a parking spot to organizing your closet. Their argument is that lots of daily choices are the same optimization problems computers solve. We're just running them on much messier hardware.
## The trap of local optimization
Optimization theory has a well-known problem called **local optima**. You find a solution better than everything nearby, so you stop looking. Meanwhile a much better solution exists somewhere else, and you'll never find it because you're stuck on your little hill.
I think CS students fall into this all the time in real life. We pour energy into the small stuff, the five-second routines, the walking routes, the laundry algorithms, and miss the bigger picture. You can have the most efficient morning routine in the world and still be headed the wrong way.
Then there's **premature optimization**. Donald Knuth famously said "premature optimization is the root of all evil." In programming, that means don't optimize code before you know where the real bottlenecks are. In life, it means you probably shouldn't spend twenty minutes working out the fastest way to hang six shirts.
We do it anyway.
## The Singapore factor
Living in Singapore makes it worse, or at least more visible. Everything here is already optimized. The MRT runs on time. Hawker centres are models of throughput. Even queuing at food stalls has an unspoken protocol.
When your city is already optimized at the systems level, it's natural to start optimizing yourself too. You're surrounded by proof that efficiency works, that shaving seconds matters at scale, and that well-designed systems just *feel* better.
So you start treating your own life like a system. Sometimes that's fine. There's a quiet satisfaction in a well-run routine, in knowing you've taken the friction out of something you do every day.
## Learning to let some things be O(n²)
The real skill is knowing when to stop optimizing.
Some things are worth doing inefficiently. A longer walk home past the park. A slow morning where you sit down for breakfast. A conversation with no agenda or outcome.
Not everything needs to be squeezed into its most efficient form. Sometimes the "wasted" time is the whole point.
I'm still working on it. My brain still calculates the fastest path through the grocery store, and I still pre-plan my movements when I'm carrying bags up the stairs. Old habits die hard when they're compiled into your neural firmware.
But I'm getting better at spotting the moments where the inefficiency is the feature, not the bug.
## References
1. Wing, J. M. (2006). "Computational Thinking." *Communications of the ACM*, 49(3), 33-35. [https://www.cs.princeton.edu/\~chazelle/courses/BIB/jeannette-wing.pdf](https://www.cs.princeton.edu/~chazelle/courses/BIB/jeannette-wing.pdf)
2. Christian, B. & Griffiths, T. (2016). *Algorithms to Live By: The Computer Science of Human Decisions*. Henry Holt and Company. [https://us.macmillan.com/books/9781250118363/algorithmstoliveby/](https://us.macmillan.com/books/9781250118363/algorithmstoliveby/)
3. Knuth, D. E. (1974). "Structured Programming with go to Statements." *ACM Computing Surveys*, 6(4), 261-301.
