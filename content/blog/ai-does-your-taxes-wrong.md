---
title: "AI does your taxes wrong"
date: "2026-04-06"
lastEdited: "2026-04-30T09:28:00.000Z"
tags: ["AI"]
tagColors: {"AI":"purple"}
postTags: []
---

One in four American taxpayers now use AI chatbots to help file their taxes. That number doubled from last year. You can see why. Tax season is stressful, professional help is expensive, and AI sounds like it knows what it's talking about. The problem is AI gets taxes wrong, often by thousands of dollars, and most people never find out.
Taxes are about the worst job you could give a large language model. They need exact calculations, knowledge of obscure rules, and no room for error. LLMs don't reliably deliver any of that. The 2026 tax season is turning into a case study of what happens when AI goes into high-stakes work before it's ready.
## The numbers are alarming
The New York Times ran one of the most telling tests this year. They gave four leading chatbots, Google's Gemini, OpenAI's ChatGPT, Anthropic's Claude and xAI's Grok, eight fictional tax scenarios written by TaxSlayer. The chatbots got the refund or amount owed to the IRS wrong by an average of more than \$2,000. Even with every form and document they needed, they still got the math wrong.
The ORCA Benchmark from Omni Calculator looks wider. In finance and economics, leading AI models gave "unstable" results up to 78% of the time, often producing different wrong answers to the same prompt. They also underestimated long-term savings projections by as much as 40%.
TaxCalcBench tested models on full tax return preparation. The best model, GPT-5 with web search, scored 41.67% accuracy. The top model got most returns wrong.
## Why LLMs fail at taxes
The problem is how these models are built. Tax software like TurboTax runs on procedural "if-then" logic designed for mathematical precision. Every calculation follows a fixed path. LLMs don't work that way. Erik Brynjolfsson, a senior fellow at Stanford's Institute for Human-Centered AI, told the New York Times that LLMs are prediction engines that "can be superhuman at many tasks yet fail at some that seem simpler to humans."
Technology analyst Benedict Evans was blunter: "These models get dramatically better over the course of every six months. But they still give you what is roughly the right answer, and that's not what you want."
"Roughly right" is fine for summarizing an article or brainstorming. For taxes it's a disaster. The U.S. tax code is a chain of dependencies where one wrong number ripples through the whole return. A misclassified deduction, a rounding error on capital gains, a missed phase-out threshold: any of them can snowball into a big discrepancy.
Tax prep also needs judgment about context. Take a simple-sounding question: can you deduct your dog? A CPA would say "it depends." Pets aren't deductible, but a seeing-eye dog can count as a medical expense in certain cases. Ask a chatbot and, as one tax expert told CNBC, it may open with "yes," and plenty of people stop reading once they hear what they wanted.
## The confidence-competence gap
This is the most dangerous trait of LLMs in high-stakes work. They sound confident whether they're right or not. No hesitation, no "I'm not sure about this one." The answer reads like it came from someone who knows the subject.
That false confidence plays straight into a well-known human bias. We trust sources that sound authoritative. A fluent, well-structured answer about your tax situation feels reliable. According to the IPX 1031 Tax Procrastinators Survey, 46% of Americans say they trust AI to give accurate tax guidance.
The damage happens in the gap between how competent the AI seems and how competent it is. You don't know what you don't know, and the AI won't tell you.
## Nondeterminism meets financial compliance
There's a deeper technical problem most people never think about. A calculator gives the same answer every time. AI doesn't. The ORCA researchers put it well: "Calculators are predictable, always giving the same answer. AI is different. Mathematically, a model can get a question right today and wrong tomorrow."
That's built into how these models work. They generate responses probabilistically, so the same prompt can give different outputs on different runs. In creative writing that's useful. In tax compliance it's a liability.
Ask the same tax question twice and you can get two different answers, both wrong in different ways. The ORCA benchmark measures exactly this instability, and finance scored among the worst of every domain tested.
## The liability problem
When AI files your taxes wrong, you pay.
The IRS is clear on this. The Taxpayer Advocate Service warns that taxpayers are responsible for the accuracy of their returns no matter what tools they used. As one tax expert told CNBC, "If you make a mistake while using AI to do your taxes, it could get you in trouble with the IRS. And a valid excuse isn't, 'The AI made me do it.'"
The consequences are real. Accuracy-related penalties can reach 20% of the underpayment. You may owe extra tax plus interest from the original due date. An audit means documentation requests, dealing with examiners, and possibly paying for professional representation.
And the IRS is now using AI-driven audit systems for "high-precision automated flagging." Any mismatch between what a broker reports and what you file is more and more likely to trigger an automated notice. The same technology that makes it easier to file wrong is making it easier for the IRS to catch you.
## The accountants are already seeing it
Accountants and bookkeepers are cleaning up AI-made tax messes right now. A 2025 survey of 500 of them found 76% saw more clients using LLMs for tax or bookkeeping advice, and they were spotting mistakes regularly.
The most common errors were misread business expenses (44%), incorrect tax claims or charges (43%), bad personal tax planning (36%) and payroll errors (35%). None of these are exotic edge cases. This is everyday tax work that AI gets wrong often enough to cause real problems.

```mermaid
xychart-beta
    title "AI errors accountants found (% of respondents)"
    x-axis ["Business expenses", "Tax claims", "Personal planning", "Payroll"]
    y-axis "Percent" 0 --> 50
    bar [44, 43, 36, 35]
```

Even TurboTax's own AI assistant, Intuit Assist, struggled. When it was deployed to answer tax questions, it gave irrelevant answers. When the answers were on topic, they were often wrong. If the company behind TurboTax can't get an AI to answer tax questions reliably, that tells you something.
## The nuanced take
AI isn't useless for taxes. For simple situations, like a W-2 employee taking standard deductions, it can probably explain basic concepts and point you the right way. It's decent at explaining what a 1099 form is or listing the general steps of filing.
The trouble is most people don't know whether their situation is simple. AI won't reliably tell you when you've crossed that line. It'll happily take on edge cases, multi-step calculations and obscure deductions in the same confident tone it uses for everything.
Traditional tax prep has never been perfect either. Humans make tax errors. TurboTax and other software have their own problems. The difference is you can audit a human's reasoning. You can ask a CPA to show their work. You can trace procedural software step by step. An LLM's reasoning is opaque, can't be reproduced, and may change every time you ask.
## What this tells us about AI deployment
Taxes are a small version of a much bigger pattern. We're rushing AI into work where being wrong is expensive, while the technology is built for work where being roughly right is good enough.
Adoption is outrunning reliability. Usage more than doubled in a single year, from 11% to roughly 25% of filers. What drove that growth was AI getting much better at sounding good at taxes.
The useful question is which tool fits which job. AI is excellent at pattern recognition, summarization and creative generation. Taxes need deterministic calculation, regulatory precision and judgment about individual circumstances. Those are different skills, and mixing them up costs money.
For now, do the boring thing. Use AI to learn tax concepts if you want, but check everything against official IRS guidance. For actual filing, use established tax software or a qualified professional. What you save by letting a chatbot do your taxes can easily cost you several times more in penalties, interest and fees to fix it.
The 2026 tax season will probably produce a wave of correction notices and audit flags, because people asked AI to do something it was never built to do well and trusted the confident answer over the correct one.
## References
1. [A Word to the Wise: Don't Trust A.I. to File Your Taxes](https://www.nytimes.com/2026/03/05/technology/artificial-intelligence-taxes-tax-refund.html), The New York Times, March 2026
2. [Be Careful: AI Tax Calculation Risk Hits Up to 78% Incorrect Answers](https://www.omnicalculator.com/reports/ai-tax-calculation-risk-2026), Omni Calculator, 2026
3. [Measuring AI Tax Accuracy: Comparing Filed to ChatGPT, Claude, and Gemini on TaxCalcBench](https://www.filed.com/measuring-ai-tax-accuracy-filed-vs-chatgpt-claude-gemini), Filed, 2026
4. [I Asked ChatGPT for Tax Help, Experts Say I Fell into a Classic Trap](https://www.cnbc.com/2026/03/31/ai-tax-help-pitfalls.html), CNBC, March 2026
5. [AI-Generated Tax Errors Are Piling Up, Accountants Warn](https://ca.finance.yahoo.com/news/a-lot-of-overpromise-ai-generated-tax-errors-are-piling-up-accountants-warn-120000217.html), Yahoo Finance Canada, 2026
6. [Using AI to Do Your Taxes Is Likely to Backfire Spectacularly](https://futurism.com/artificial-intelligence/taxes-with-ai-disaster), Futurism, 2026
7. [Tax Procrastination Statistics 2026](https://www.ipx1031.com/americas-biggest-tax-procrastinators-2026/), IPX 1031, 2026
8. [ORCA Benchmark Update: Gemini 3 Flash Crushes ChatGPT-5.2 in Accuracy Test](https://www.blufftontoday.com/press-release/story/56032/gemini-3-flash-crushes-chatgpt-5-2-in-accuracy-test-orca-benchmark-update/), EIN Presswire, March 2026
9. [Is AI Generated Tax Advice Making the Grade?](https://www.taxpayeradvocate.irs.gov/news/tax-tips/is-ai-generated-tax-advice-making-the-grade/2024/06/), IRS Taxpayer Advocate Service
10. [Risks of Using AI for Tax Preparation: What Taxpayers Must Know](https://www.davidovcpa.com/uncategorized/risks-of-using-ai-for-tax-preparation-what-taxpayers-must-know/), Davidov CPA
11. [As Tax Deadline Approaches, Consumers Turn to AI Before Filing](https://www.pymnts.com/taxes/2026/as-tax-deadline-approaches-consumers-are-going-to-ai-before-filing/), PYMNTS, 2026
