---
title: "We stopped reading terms of service"
date: "2026-03-20"
lastEdited: "2026-04-29T15:51:00.000Z"
tags: ["Thoughts"]
tagColors: {"Thoughts":"gray"}
postTags: []
---

Nobody reads terms of service. You know it. I know it. The companies writing them definitely know it. We scroll to the bottom, click "I agree" and get on with our day. That's been true for decades. With AI, what we're blindly agreeing to matters a lot more, and the whole consent model is starting to crack.
## The scale of the problem
A widely cited Carnegie Mellon study found the average American would need roughly 76 eight-hour work days a year just to read the privacy policies they come across online. Nationally, that's about 53.8 billion hours of reading, with an estimated opportunity cost above \$780 billion. That's more than consumers spend to get online in the first place.
The policies aren't getting shorter either. A 2019 analysis of 70 popular digital services found social media platforms alone averaged over 34,000 words of combined terms of service and privacy policy, close to three hours of reading per service. Twitter (now X) topped the list at 83,432 words.
A Brookings survey put numbers on it: about 32% of people never read terms of service, 39% only sometimes do, and just 20% say they read them most of the time. Nearly three-quarters of people are non-readers or partial readers. Skipping them is a rational response to an irrational system.

```mermaid
xychart-beta
  title "How often people read terms of service (%)"
  x-axis ["Never", "Sometimes", "Most of the time"]
  y-axis "Share of people (%)" 0 --> 50
  bar [32, 39, 20]
```

## What changed with AI
For years, skipping the terms mostly meant letting a company send you marketing emails or share anonymised analytics. Low stakes. Ignoring the fine print felt fine.
That changed. In 2024, a New York Times investigation found that companies including Google, Snap and Meta were quietly rewriting their terms to add language about "artificial intelligence," "machine learning" and "generative AI." Some changes were a few words. Others added whole sections on how AI models would access user data.
Now it's everywhere. xAI's terms give the company "full rights to use any data" submitted by users who aren't logged in. Google's free-tier terms let user content be used to "provide, improve, and develop Google products and services and machine learning technologies." Starlink updated its privacy policy to allow AI training on customer data, though at least there's an opt-out toggle. Adobe got hammered on social media in 2024 after a routine terms update made people think their content would feed AI models, and the company rushed to rewrite it in clearer language.
The U.S. Federal Trade Commission noticed. In February 2024, the FTC published a pointed blog post warning that "any firm that reneges on its user privacy commitments risks running afoul of the law," calling out companies that loosen their data practices through "surreptitious, retroactive amendment" to their terms.
What we agree to now includes training rights for AI models, use of our voice and likeness, conversation logging and broad content licensing. The gap between what people think they're agreeing to and what they're signing has never been wider.
## Consent theater
The "I agree" button is a legal fiction. If it takes 76 work days to read every policy you meet in a year, then nobody is giving informed consent. The system depends on you not reading it. The length and complexity are the point.
Call it consent theater. It looks like consent and has the legal shape of consent, with none of the substance. You can't meaningfully agree to something you haven't read, and the system is built so you won't read it.
Bloomberg Law reported that LinkedIn, Zoom and eBay have all faced backlash, and even lawsuits, over opaque policy updates. But the backlash always fades and nothing changes underneath. Companies write longer, more complex terms. Users click through faster. The gap gets wider.
## If consent is impossible, the system needs to change
When individual responsibility is structurally impossible, it stops being about individual behaviour and becomes a design problem. We don't blame people for not reading the ingredients on everything they buy. We gave them nutrition labels.
Applying that to privacy isn't a new idea. Carnegie Mellon researchers proposed a "privacy nutrition label" in 2009 to show data collection practices in a standard, scannable format. Apple shipped a version in 2020, requiring developers to disclose data practices through privacy labels on App Store listings.
Results are mixed. A UNSW study found apps saw an average 14% drop in weekly downloads after Apple made the labels mandatory, so they do change behaviour. But research from the Privacy Enhancing Technologies Symposium found the labels "currently play a limited role in informing or empowering participants," partly because developers self-report the information and nobody audits it.
Then there's the AI route. ToS;DR (Terms of Service; Didn't Read) uses community review to grade terms of service from A to E. Browser extensions now use AI to summarise terms on the fly. ZDNET tested several AI tools for summarising terms and found ChatGPT and Perplexity gave the clearest results.
So we now rely on AI to understand what AI companies are doing with our data. Lovely.
## Where regulation is heading
The EU AI Act, which entered into force in August 2024, requires providers of general-purpose AI models to publish summaries of the data used to train them. Those transparency obligations applied from August 2025. It's a step, but a summary of training data is a long way from clear, enforceable limits on what companies can do with your personal information.
Singapore's Personal Data Protection Act (PDPA) takes a different route. In 2024 the PDPC released advisory guidelines on using personal data in AI systems. They cover the development, testing, deployment and procurement stages, and spell out when consent is required versus when exceptions like the Business Improvement Exception or Research Exception apply. It's more structured, but it still puts the burden of understanding on the individual.
The bigger problem is that regulation lags technology by years, sometimes decades. By the time the rules arrive, the data is collected, the models are trained and the terms are agreed.
## What could work
No single fix will do it. Probably a mix of these:
**Standardised disclosure labels.** Not self-reported. Audited, regulated labels that say in plain language what data is collected, whether it's used for AI training and whether you can opt out. Nutrition facts with teeth.
**Sensible defaults.** Instead of an opt-out buried in account settings, your data shouldn't be used for AI training unless you explicitly say yes. "You agreed because you didn't find the toggle" isn't consent.
**AI-readable terms.** If humans can't read these documents, write them in both plain language and a machine-readable format that your own AI agent can parse. It could flag the bad clauses before you click "I agree."
**A regulatory floor.** Some uses of personal data should be banned no matter what the terms say. If a practice is harmful enough, no "I agree" button should make it legal.
## Built for spam
We built a consent system for a time when the worst case was spam. Now clicking "I agree" might mean your conversations train an AI model, your writing style gets absorbed into a language model, or your likeness gets used in ways you never pictured.
The system works as designed. It was designed for the companies, not for you.
## References
1. McDonald, A.M. & Cranor, L.F. "The Cost of Reading Privacy Policies," Carnegie Mellon University (2008). Available at: [https://techland.time.com/2012/03/06/youd-need-76-work-days-to-read-all-your-privacy-policies-each-year/](https://techland.time.com/2012/03/06/youd-need-76-work-days-to-read-all-your-privacy-policies-each-year/)
2. "A Policy Length Analysis for 70 Digital Services," The Biggest Lie on the Internet (2019). Available at: [https://www.biggestlieonline.com/policy-length-analysis-2019/](https://www.biggestlieonline.com/policy-length-analysis-2019/)
3. "Brookings Survey Finds Three-Quarters of Online Users Rarely Read Business Terms of Service," Brookings Institution. Available at: [https://www.brookings.edu/articles/brookings-survey-finds-three-quarters-of-online-users-rarely-read-business-terms-of-service/](https://www.brookings.edu/articles/brookings-survey-finds-three-quarters-of-online-users-rarely-read-business-terms-of-service/)
4. "When the Terms of Service Change to Make Way for A.I. Training," The New York Times (June 2024). Available at: [https://www.nytimes.com/2024/06/26/technology/terms-service-ai-training.html](https://www.nytimes.com/2024/06/26/technology/terms-service-ai-training.html)
5. "AI (and Other) Companies: Quietly Changing Your Terms of Service Could Be Unfair or Deceptive," U.S. Federal Trade Commission (February 2024). Available at: [https://www.ftc.gov/policy/advocacy-research/tech-at-ftc/2024/02/ai-other-companies-quietly-changing-your-terms-service-could-be-unfair-or-deceptive](https://www.ftc.gov/policy/advocacy-research/tech-at-ftc/2024/02/ai-other-companies-quietly-changing-your-terms-service-could-be-unfair-or-deceptive)
6. "The Fine Print of AI Terms of Service: What Most Businesses Miss," TermsFeed. Available at: [https://www.termsfeed.com/blog/ai-terms-service-fine-print/](https://www.termsfeed.com/blog/ai-terms-service-fine-print/)
7. "Privacy, AI Fears Jolt Companies to Rewrite Legal Terms of Use," Bloomberg Law. Available at: [https://news.bloomberglaw.com/privacy-and-data-security/privacy-ai-fears-jolt-companies-to-rewrite-legal-terms-of-use](https://news.bloomberglaw.com/privacy-and-data-security/privacy-ai-fears-jolt-companies-to-rewrite-legal-terms-of-use)
8. Kelley, P.G. et al. "A 'Nutrition Label' for Privacy," Carnegie Mellon University (2009). Available at: [https://cups.cs.cmu.edu/soups/2009/proceedings/a4-kelley.pdf](https://cups.cs.cmu.edu/soups/2009/proceedings/a4-kelley.pdf)
9. "How Mobile App Data Privacy Concerns Impact Firm Performance," UNSW Business Think. Available at: [https://www.businessthink.unsw.edu.au/articles/data-privacy-mobile-apps-downloads-labels](https://www.businessthink.unsw.edu.au/articles/data-privacy-mobile-apps-downloads-labels)
10. "How Usable Are iOS App Privacy Labels?," Proceedings on Privacy Enhancing Technologies (2022). Available at: [https://petsymposium.org/popets/2022/popets-2022-0106.pdf](https://petsymposium.org/popets/2022/popets-2022-0106.pdf)
11. ToS;DR (Terms of Service; Didn't Read). Available at: [https://tosdr.org/](https://tosdr.org/)
12. "I Used AI to Summarize Boring ToS Agreements, and These Two Tools Did It Best," ZDNET. Available at: [https://www.zdnet.com/article/i-used-ai-to-summarize-boring-tos-agreements-and-these-two-tools-did-it-best/](https://www.zdnet.com/article/i-used-ai-to-summarize-boring-tos-agreements-and-these-two-tools-did-it-best/)
13. "AI Act," European Commission Digital Strategy. Available at: [https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai)
14. "Advisory Guidelines on Use of Personal Data in AI Recommendation and Decision Systems," Singapore PDPC (2024). Available at: [https://www.pdpc.gov.sg/guidelines-and-consultation/2024/02/advisory-guidelines-on-use-of-personal-data-in-ai-recommendation-and-decision-systems](https://www.pdpc.gov.sg/guidelines-and-consultation/2024/02/advisory-guidelines-on-use-of-personal-data-in-ai-recommendation-and-decision-systems)
15. "Starlink Is Using Your Personal Data to Train AI. Here's How to Opt Out," CNET. Available at: [https://www.cnet.com/home/internet/starlink-updates-privacy-policy-for-ai-training/](https://www.cnet.com/home/internet/starlink-updates-privacy-policy-for-ai-training/)
