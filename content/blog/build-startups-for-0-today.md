---
title: "Build startups for $0 today"
date: "2026-04-22T17:48:00.000+08:00"
lastEdited: "2026-04-29T12:31:00.000Z"
tags: ["Business"]
tagColors: {"Business":"red"}
postTags: ["Startups","SaaS","JavaScript","TypeScript","Frameworks","CLI","DevTools","Documentation","Coding","Agents","LLMs","Claude","Anthropic","Google","OpenAI","Open Source","Cloud","VPS","Pricing"]
---

Shipping software has never been cheaper. With AI coding tools, open-source infrastructure and dirt-cheap hosting, you can go from idea to production for about \$20 a month.
This is the stack I'm using right now, and it's the stack AI reaches for when you ask it to build something.
## Why the AI-native stack
The best tech stack in 2026 is whatever AI writes best. Ask any coding agent to build something without naming a framework and it will almost certainly pick TypeScript and React. The training data is there. The libraries are there. The community is huge.
So the tooling around TypeScript and React is now the path of least resistance. Libraries like [shadcn/ui](https://ui.shadcn.com/) are everywhere because AI knows them inside and out. When your coding assistant can scaffold a full feature in minutes with these tools, that advantage stacks up fast.
Use what AI is good at and you move fast, and in a startup speed matters most.
## My stack
What I run across web, mobile, docs and browser extensions.
### Framework and runtime
- [**Next.js**](https://nextjs.org/) for the web app. Still the most mature full-stack React framework with server components, API routes, and edge support baked in.
- [**React Native**](https://reactnative.dev/)** + **[**NativeWind**](https://www.nativewind.dev/) for mobile. NativeWind brings Tailwind CSS to React Native, so you can share mental models (and sometimes actual components) between web and mobile.
- [**Hono**](https://hono.dev/) as a lightweight API framework. It runs anywhere, from Bun to Cloudflare Workers to Node, and it's very fast.
- [**Bun**](https://bun.sh/) as the JavaScript runtime and package manager. Faster installs and faster scripts than Node + npm.
### Authentication and payments
- [**Better Auth**](https://www.better-auth.com/) for authentication. It's a TypeScript-first, open-source auth library that runs directly inside your app. No external identity provider needed. It supports social login, two-factor auth, passkeys, and organizations through a clean plugin system. Trusted by companies like OpenAI and Databricks.
- [**Polar**](https://polar.sh/) for payments and billing. Polar is a merchant of record, which means it handles global tax compliance, subscriptions, usage-based billing, and customer portals for you. The pricing is 4% + 40¢ per transaction with no monthly fees. For an indie startup, not thinking about VAT and sales tax across 100+ countries is a big deal.
### Documentation and tooling
- [**Fumadocs**](https://fumadocs.dev/) for documentation. A React-native (not React Native) documentation framework that works on top of Next.js and other React frameworks. It supports MDX and full-text search, and the default theme looks good out of the box.
- [**Biome**](https://biomejs.dev/) for linting and formatting. It's a Rust-based, all-in-one replacement for ESLint and Prettier that runs in milliseconds.
- [**Ultracite**](https://ultracite.ai/) for zero-config linting presets. It layers on top of Biome (or ESLint + Prettier) with hundreds of preconfigured rules optimized for TypeScript projects. It even generates rules for AI agents so your coding assistants follow the same style as your team.
- [**Husky**](https://typicode.github.io/husky/) for Git hooks. Runs your linter and formatter before every commit so bad code never hits the repo.
### Browser extensions
- [**WXT**](https://wxt.dev/) for building browser extensions. It's the leading framework for Manifest V3 extensions, with first-class TypeScript support, hot module reloading and cross-browser builds. If your product needs a Chrome extension, use WXT.
## The coding setup
This is where the \$20 figure comes from.
**Primary: **[**Claude**](https://claude.ai/)** subscription at \$20/month.** Claude, especially through Claude Code, is the best I've used for agentic coding. You give it a task, it reads your codebase, maps dependencies and builds the feature. It works like a fast pair programmer that doesn't get tired.
**Fallback: **[**Google Antigravity**](https://idx.google.com/)** at \$0.** Antigravity is Google's AI-powered development environment, currently in free public preview. It uses Gemini 3 Pro by default but is model-agnostic, so you can plug in other models. Generous rate limits make it a solid free option when your Claude budget runs dry.
**Second fallback: **[**Gemini CLI**](https://github.com/google-gemini/gemini-cli)** / **[**Codex CLI**](https://github.com/openai/codex)** at \$0.** Terminal-based AI coding tools that work directly in your workflow. Both are free or have generous free tiers, and they're great for quick tasks.
So your main coding tool costs \$20/month and you have two free fallbacks. Writing one more feature costs close to nothing.
## Hosting and infrastructure
- [**Hetzner**](https://www.hetzner.com/) for servers. European cloud provider with some of the best price-to-performance around. A capable VPS starts at a few dollars per month.
- [**Coolify**](https://coolify.io/) for deployment. It's an open-source, self-hosted alternative to Vercel, Heroku, and Netlify. You install it on your Hetzner VPS and get push-to-deploy, free SSL certificates, database management, and no vendor lock-in. Teams have reported replacing \$600/month Vercel bills with \$17-90/month on Hetzner + Coolify.
- [**Spaceship**](https://www.spaceship.com/)** or **[**Namecheap**](https://www.namecheap.com/) for domains. A .com domain runs about \$10/year.
Total infrastructure cost: somewhere between \$5 and \$20 per month, depending on traffic.
## The full cost breakdown
<table header-row="true">
<tr>
<td>Category</td>
<td>Tool</td>
<td>Monthly cost</td>
</tr>
<tr>
<td>AI coding</td>
<td>Claude subscription</td>
<td>\$20</td>
</tr>
<tr>
<td>AI coding (fallback)</td>
<td>Antigravity, Gemini CLI</td>
<td>\$0</td>
</tr>
<tr>
<td>Server</td>
<td>Hetzner VPS + Coolify</td>
<td>\~\$5-10</td>
</tr>
<tr>
<td>Domain</td>
<td>Spaceship or Namecheap</td>
<td>\~\$1 (annualized)</td>
</tr>
<tr>
<td>Auth</td>
<td>Better Auth (self-hosted)</td>
<td>\$0</td>
</tr>
<tr>
<td>Payments</td>
<td>Polar (4% + 40¢ per tx)</td>
<td>\$0 upfront</td>
</tr>
<tr>
<td>Linting and tooling</td>
<td>Biome, Ultracite, Husky</td>
<td>\$0</td>
</tr>
<tr>
<td>Docs</td>
<td>Fumadocs</td>
<td>\$0</td>
</tr>
<tr>
<td>**Total**</td>
<td></td>
<td>**\~\$21-31/month**</td>
</tr>
</table>
That covers a full-stack web app, mobile app, docs site and browser extension.
## What this changes
Three years ago, a startup needed a team, runway and months of development. Today one developer with \$20/month and the right AI tools can ship production software in days. The TypeScript and React world is so mature, and AI knows it so well, that the hard parts of building software are turning into commodities.
That doesn't make a successful startup free. You still need a good idea, distribution, and a real problem to solve. But "I can't afford to build it" doesn't hold up anymore.
## References
1. Better Auth, official documentation and homepage. [https://www.better-auth.com/](https://www.better-auth.com/)
2. Polar, open-source payments infrastructure for developers. [https://polar.sh/](https://polar.sh/)
3. Coolify, open-source self-hosted deployment platform. [https://coolify.io/](https://coolify.io/)
4. Fumadocs, the React.js documentation framework. [https://fumadocs.dev/](https://fumadocs.dev/)
5. WXT, next-generation web extension framework. [https://wxt.dev/](https://wxt.dev/)
6. Ultracite, zero-configuration linting and formatting preset. [https://ultracite.ai/](https://ultracite.ai/)
7. Hono, ultrafast web framework for the edge. [https://hono.dev/](https://hono.dev/)
8. Bun, fast all-in-one JavaScript runtime. [https://bun.sh/](https://bun.sh/)
9. Biome, one toolchain for your web project. [https://biomejs.dev/](https://biomejs.dev/)
10. MassiveGRID, "Vercel vs Self-Hosted Coolify: The True Cost Comparison for 2026." [https://www.massivegrid.com/blog/vercel-vs-self-hosted-coolify-cost-comparison/](https://www.massivegrid.com/blog/vercel-vs-self-hosted-coolify-cost-comparison/)
11. Google Antigravity, AI-powered development environment. [https://idx.google.com/](https://idx.google.com/)
12. Hetzner, cloud hosting provider. [https://www.hetzner.com/](https://www.hetzner.com/)
