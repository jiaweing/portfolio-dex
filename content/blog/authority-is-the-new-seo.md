---
title: "Authority is the new SEO"
date: "2026-04-21"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Marketing","OpenAI","Google","ChatGPT"]
---

For twenty years, getting found online meant playing a well-known game. Pick the right keywords, build backlinks, speed up your pages, nail your meta tags. The rules were clear, the tools were mature, and the feedback was quick: do the thing, watch your rank move.
That game is ending. AI search engines, from ChatGPT to Google's AI Overviews to Perplexity, are swapping keyword-based retrieval for authority-based selection. They don't ask "does this page match the query?" anymore. They ask "is this source trustworthy enough to cite?"
## The old game vs. the new game
Traditional SEO was about ranking pages. You optimized content for specific search terms, earned backlinks to raise domain authority, and fought for position on a results page. The system rewarded relevance, technical hygiene and link equity. A small site with great content and smart optimization could absolutely beat a bigger competitor.
AI search is different. Instead of a list of links, these systems write an answer from sources they consider credible, then cite those sources (sometimes). Choosing sources is less about matching keywords and more about judging trust. As a Search Engine Land analysis put it, "authority is no longer a secondary ranking factor, it's the foundational principle."
Roughly:
- **Traditional SEO**: optimize for keywords, backlinks, page speed. Compete for position.
- **AI SEO**: optimize for being credible. Compete for citation.
## What the data shows
SE Ranking ran one of the biggest studies so far, looking at 129,000 domains and over 216,000 pages across 20 industries to see what drives ChatGPT citations.
Referring domains were the strongest single predictor of being cited. Sites with up to 2,500 referring domains averaged just 1.6 to 1.8 citations. At the 32,000 referring domain mark, citations nearly doubled, from 2.9 to 5.6. Sites with over 350,000 referring domains averaged 8.4.
Domain Trust scores looked the same. Sites scoring below 43 averaged 1.6 citations. Those at 91-96 averaged 6. Sites at 97-100 averaged 8.4. Page-level trust mattered far less than domain-level signals, which suggests ChatGPT cares more about a domain's overall reputation than about any single piece of content.

```mermaid
xychart-beta
    title "Avg ChatGPT citations by Domain Trust score"
    x-axis ["Below 43", "91-96", "97-100"]
    y-axis "Citations" 0 --> 10
    bar [1.6, 6, 8.4]
```

Traffic tells the same story. Sites under 190,000 monthly visitors averaged only 2 to 2.9 citations. Traffic only started to correlate with citations past that line, and domains with 10 million-plus visitors averaged 8.5.
The researchers called it a "trust threshold" effect: below a certain level of authority, AI systems basically can't see you. It looks like a step function: you're above the threshold or you don't exist.
## Google's E-E-A-T, turned up
Google has pushed this way for years with E-E-A-T: Experience, Expertise, Authoritativeness, Trustworthiness. It started as E-A-T in Google's search quality rater guidelines, and the extra "E" for Experience came in 2022 to stress firsthand knowledge.
The difference is how much it counts. In classic Google search, E-E-A-T was one signal among many. A smaller site could still rank for long-tail keywords if the content was really relevant. There was enough slack that good content could find its audience without big institutional backing.
AI search squeezes that slack out. When ChatGPT or Google's AI Mode picks sources for a synthesized answer, it has to make yes-or-no calls on trust. There's no page two. No long tail to compete on. You're cited or you're not.
A [ZipTie.dev](http://ZipTie.dev) analysis found 96% of AI citations go to sources with strong E-E-A-T signals, and that mid-ranked pages with better E-E-A-T get cited 2.3x more often than top-ranked pages. Being authoritative beats being optimized.
GPT-5.3, released in March 2026, pushed this further. OpenAI's update focused on "more accurate answers" and "richer and better-contextualized results when searching the web." In practice that has meant citing fewer sources overall and being pickier about which ones make it.
## The extraction problem
All this is happening on top of a bigger problem: AI systems take in far more content than they send back as traffic.
Cloudflare CEO Matthew Prince shared numbers that show how lopsided it is. Ten years ago, Google crawled about 2 pages for every visitor it sent a publisher. By mid-2025 that was 18:1. For OpenAI it was 1,500:1. For Anthropic, 60,000:1.
Google's AI Overviews now show up in up to 25% of searches, and Semrush data shows 93% of searches in Google's AI Mode end without a single click to an outside website. Some publishers have reported organic traffic drops of 50-90% as AI summaries answer queries directly.
AI systems need high-quality content to give good answers. But the economics of making that content are falling apart, because the systems take the value without sending back anything close to equal traffic. The exact authority signals AI search rewards (deep expertise, original research, steady publishing) need sustained investment that's harder to justify when the traffic never comes back.
## Who wins, who loses
The authority-first model has obvious winners: institutions, established brands, credentialed experts, and anyone with a big, varied backlink profile built over years. They already have the trust signals AI is looking for. For them this mostly reinforces advantages they already had.
The losers are just as obvious: indie creators, new voices, unconventional thinkers, and anyone building authority from zero. The people most likely to have original insight (outsiders, builders, practitioners) are often the least likely to have traditional authority signals.
Take a developer who has spent five years building tools and writing about it. Their blog might hold genuinely new insights that no institutional source has. But if their domain has 500 referring domains instead of 32,000, AI systems will probably never surface it.
Traditional search had its biases, but there was at least a path for smaller voices to get seen through smart optimization and good content. AI search narrows that path. Instead of Google's algorithm deciding what's relevant, an LLM decides what's "authoritative," and it heavily favours scale and incumbency.
The indie web already feels it. As one Indie Hackers post put it, "If your product isn't mentioned in those answers, you're invisible." Zero-click search plus authority-first citation means the window for newcomers to build organic visibility is closing.
## What individual creators can do
It's not hopeless. Some strategies work even without institutional backing.
**Be the primary source, not the aggregator.** AI systems want original information: unique data, firsthand experience, new analysis. If you're summarizing what others already said, you're up against sources with far more authority. If you're where an insight or dataset originates, you're much harder to replace.
**Build depth, not breadth.** Topical authority, deep expertise in one niche, matters more than skimming lots of topics. SE Ranking's data suggests content depth and specificity affect citation alongside domain-level authority. A site that's *the* definitive resource on a narrow topic has a better shot at being cited than one that covers everything shallowly.
**Show up on other people's sites.** ChatGPT and other AI systems pull from a wide range of sources, including Reddit threads, comparison sites, review platforms and industry publications. Your presence across all of that counts. Original forum contributions, thoughtful replies where your audience hangs out, and mentions in third-party publications all build the spread-out authority AI systems recognize.
**Structure your content for machines.** Schema markup, clean formatting, explicit author credentials and well-organized information all help AI systems parse and trust your content. [ZipTie.dev](http://ZipTie.dev)'s analysis found schema markup alone gave a 73% selection boost for AI Overview inclusion.
**Publish consistently.** Volume alone doesn't create authority, but steady publishing over time builds a track record AI systems can judge. Hundreds of focused, high-quality posts in one domain send a stronger signal than a handful of excellent ones.
## From open field to gatekeepers
Going from keywords to authority means going from open discoverability to credentialed gatekeeping. Traditional search, flaws and all, was a fairly open field. You could learn the rules, apply them and compete. AI search has opaque rules, a high bar for visibility, and almost no feedback.
That isn't all on AI companies. Traditional search had the same bias toward established players. AI makes it more explicit and more all-or-nothing. When a system has to give one answer instead of ten options, the lean toward "safe" authoritative sources is built in.
For the wider web, I don't know yet whether this concentration of visibility is a phase or the new normal. Will AI systems find subtler ways to judge authority that leave room for new voices? Or will the web split into a few heavily cited sources and everything else?
For now, ranking doesn't matter if you're not cited, and keywords don't matter if the AI doesn't trust you.
## References
1. [SE Ranking: How to Optimize for ChatGPT](https://seranking.com/blog/how-to-optimize-for-chatgpt/)
2. [Search Engine Journal: New Data Reveals The Top 20 Factors Influencing ChatGPT Citations](https://www.searchenginejournal.com/new-data-top-factors-influencing-chatgpt-citations/561954/)
3. [Search Engine Land: The Authority Era: How AI is Reshaping What Ranks in Search](https://searchengineland.com/authority-ai-search-469466)
4. [ZipTie.dev](http://ZipTie.dev)[: E-E-A-T for AI Search: How to Build Authority That Gets Cited by AI Engines](https://ziptie.dev/blog/eeat-for-ai-search/)
5. [OpenAI: GPT-5.3 Instant](https://openai.com/index/gpt-5-3-instant/)
6. [Axios: Publishers Facing Existential Threat from AI, Cloudflare CEO Says](https://www.axios.com/2025/06/19/ai-search-traffic-publishers)
7. [Semrush: We Studied the Impact of AI Search on SEO Traffic](https://www.semrush.com/blog/ai-search-seo-traffic-study/)
8. [Yotpo: ChatGPT SEO and GEO 2026: 12 Tips To Get Cited In AI Answers](https://www.yotpo.com/blog/chatgpt-seo-geo-tips/)
9. [Google Search Central: Creating Helpful, Reliable, People-First Content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
10. [Semrush: AI Search Trust Signals: The Practical Audit (2026 Guide)](https://www.semrush.com/blog/ai-search-trust-signals/)
