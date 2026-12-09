---
title: "In 2026, slides are HTML"
date: "2026-04-21T15:27:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Tech"]
tagColors: {"Tech":"orange"}
postTags: ["Claude","Anthropic","OpenAI","ChatGPT","LLMs","Models","Prompt Engineering","Agents","Open Source","JavaScript","Web","Frameworks","SaaS"]
---

AI got good enough at writing HTML and CSS that the old workflow of dragging boxes around a canvas started to feel like unnecessary overhead. No single product launch or viral moment caused it.
In 2026, slides are HTML.
## The drag-and-drop era is ending
For decades, the presentation workflow has been the same. Open PowerPoint, Google Slides, or Keynote. Stare at a blank slide. Drag a text box here, resize an image there, fiddle with alignment, fight with bullet spacing. The actual thinking, the structure, the argument, the narrative, takes a fraction of the time compared to the visual busywork.
Tools like Excalidraw carved out a niche by making that visual work feel more natural, more sketch-like. But even Excalidraw assumed you wanted to manually compose what goes on each slide. You were always the layout engine.
Then AI skipped the canvas entirely instead of building a better drag-and-drop tool.
## Why HTML won
The answer is simple. AI models are very good at generating HTML and CSS. They have been trained on the entire web. Every layout pattern, every responsive design trick, every animation library, it is all in the training data. Ask Claude or ChatGPT to generate a presentation as a set of styled HTML slides and you get something polished in seconds.
PowerPoint files, by contrast, are opaque binary formats (or deeply nested XML) that AI models struggle to manipulate directly. As one viral LinkedIn post put it: "HTML is the new PowerPoint. And everyone is still trying to make AI generate slides. Here's what nobody gets: AI cannot see PowerPoint files." The format itself became the bottleneck.
HTML also works better as a presentation medium. It is interactive by default. It is responsive. It can embed live data, animations, videos, iframes, anything the web can do. A PowerPoint slide is a static rectangle. An HTML slide is a web page, so the ceiling is much higher.
## Claude Cowork and the conversational workflow
Claude Cowork is the tool that made this click for many people. Instead of opening a slide editor, you open a conversation. You describe what you want: "Create a pitch deck for a sustainable coffee startup targeting B2B clients." Claude generates a complete set of HTML slides, styled, structured, and ready to present in a browser.
You are not moving boxes. You think out loud, and the AI turns it into slides. Need to split a dense slide into three? Say so. Want a different color scheme? Ask for it. The feedback loop between idea and output collapses from minutes to seconds.
```mermaid
flowchart LR
  A["Describe the deck in a chat"] --> B["AI writes HTML slides"]
  B --> C["Ask for changes"]
  C --> B
  B --> D["Present in a browser or share a URL"]
```

One designer documented building a 36-slide presentation in two hours using Claude Cowork. The old way would have taken a full day. The output was presentation-ready HTML, not a rough draft, with clean typography, consistent spacing, and smooth transitions.
Reddit threads are full of people discovering this for the first time. One user described the "wife test": their partner, a teacher who had been frustrated by ChatGPT's bland PowerPoint output, was blown away when Claude generated nicely built slides with colored backgrounds, sensible layouts, and everything she needed with just tiny adjustments.
## The tooling
Claude Cowork is not the only player. Other tools have moved toward HTML-native presentations too.
Reveal.js, the open-source HTML presentation framework, has been around for years but has found new life as the default output target for AI-generated slides. It supports nested slides, Markdown, auto-animate, PDF export, speaker notes, and syntax-highlighted code. Developers have built MCP skills and automation pipelines that let AI agents generate reveal.js decks from natural language prompts.
Gamma took a different approach, building a full platform around AI-generated presentations that feel like web pages. Rather than treating a presentation as a static set of slides, Gamma frames it as a living document. You start with a prompt, an outline, or a document upload, and AI handles the rest. The output is web-native, shareable via link, and interactive in ways PowerPoint never was.
Then there are the vibe-coding tools, Bolt, Lovable, v0, Replit, that were designed for building web apps but turned out to be surprisingly good at generating presentation pages. If you can prompt an AI to build a landing page, you can prompt it to build a slide deck. The line between "web app" and "presentation" is blurring.
## What changed
Presentations themselves are changing, beyond the tools.
Traditional slides are static. You make them, you present them, they sit in a shared drive collecting dust. HTML presentations are living artifacts. They can be updated in real time, embedded in documentation, shared as URLs, and even made interactive so the audience can explore at their own pace.
The AI presentation tools market hit \$2 billion in 2025 and is projected to reach \$10 billion by 2033. That growth comes from tools that treat presentations as web content, because that is what AI is best at generating, and not from better PowerPoint clones.
The 2026 trends in this space: intent-aware AI that understands whether you are building a board update or a sales pitch. Narrative-first generation that structures arguments before designing slides. Research-integrated workflows where the AI gathers information and builds the deck in one pass.
## The remaining friction
The biggest pain point people report is the last mile: getting AI-generated HTML into the tools their organization mandates. Many companies still require PowerPoint files for compliance, archival, or compatibility reasons. Copying 80 slides from Claude's output into Google Slides is, as one frustrated Reddit user put it, still on you.
Design consistency is another challenge. AI-generated slides are good, but they are not always on-brand. If your company has a strict design system with specific fonts, colors, and layouts, you still need to do manual work or build custom templates that the AI can follow.
Then there's taste. AI can generate a competent presentation, but a great presentation still requires human judgment about what to emphasize, what to cut, and how to structure the emotional arc of a talk. AI handles the 80% of production work. The 20% that makes a presentation memorable remains a human skill.
## Where this is going
Presentations are becoming web pages. The input is language and the output is HTML.
It is already happening. People moved from carefully crafting slides to telling AI what they want and getting something better than they could have built manually. It happened so fast that most people have not updated their idea of what "making a presentation" means.
In five years, opening PowerPoint to manually position text boxes will feel like opening a terminal to write a letter. Not wrong, but a relic of a different era.
Slides are HTML now. The sooner your workflow reflects that, the sooner you stop wasting time on layout and spend it on having something worth saying.
## References
1. Rami Hoteit, "HTML is the new PowerPoint," LinkedIn, February 2026. [Link](https://www.linkedin.com/posts/rami-hoteit-2a86b0207_html-is-the-new-powerpoint-and-everyone-activity-7425210445604618241-72ht)
2. Amine Hijaoui, "HTML based presentation: How AI-Generated Slides Are Reshaping Business," LinkedIn, 2026. [Link](https://www.linkedin.com/pulse/html-powerpoint-how-ai-generated-presentations-business-amine-hijaoui-gpw9e)
3. "AI Presentation Trends 2026: What's Actually Changing (And What Isn't)," [Beautiful.ai](http://Beautiful.ai) Blog, 2026. [Link](https://www.beautiful.ai/blog/ai-presentation-trends-2026)
4. "Best AI Presentation Maker in 2026 (A Designer's Review)," Ebaq Design, 2026. [Link](https://www.ebaqdesign.com/blog/best-ai-presentation-maker-2026)
5. [gille.ai](http://gille.ai), "I Built a 36-Slide Presentation with AI in Two Hours," February 2026. [Link](https://gille.ai/en/blog/i-built-a-presentation-with-ai-in-two-hours/)
6. reveal.js, "The HTML Presentation Framework." [Link](https://revealjs.com/)
7. "Are HTML slides replacing PowerPoint, and is GUI already obsolete?" r/HTML, Reddit, 2026. [Link](https://www.reddit.com/r/HTML/comments/1sd01ho/are_html_slides_replacing_powerpoint_and_is_gui/)
8. "Claude able to make nice powerpoints is low-key game changer," r/ClaudeAI, Reddit, 2025. [Link](https://www.reddit.com/r/ClaudeAI/comments/1odxtp2/claude_able_to_make_nice_powerpoints_is_lowkey/)
9. "From Copy-Paste to Skills: How AI Slide Creation Changed in 18 Months," Use AI Substack, 2026. [Link](https://useai.substack.com/p/from-copy-paste-to-skills-how-ai)
10. Alexander Hoyle, "How to make good lecture slides with AI assistance," 2026. [Link](https://alexanderhoyle.com/posts/ai-slide-gen.html)
