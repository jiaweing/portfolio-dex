<div align="center">
  <a href="https://jiaweing.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/brand/kit/logo/jia-wei-ng-lockup-paper.svg" />
      <img src="public/brand/kit/logo/jia-wei-ng-lockup-ink.svg" alt="Jia Wei Ng" width="360" />
    </picture>
  </a>
  <p><strong>The source of <a href="https://jiaweing.com">jiaweing.com</a></strong>, codename Dex.</p>
  <p>Writing, projects, the setup on my desk, a UI registry, live stats and a yearly Wrapped, in one Next.js app.</p>
  <p>
    <a href="https://jiaweing.com">Website</a> ·
    <a href="https://jiaweing.com/blog">Blog</a> ·
    <a href="https://jiaweing.com/projects">Projects</a> ·
    <a href="https://jiaweing.com/ui">UI registry</a> ·
    <a href="https://jiaweing.com/2026">2026 Wrapped</a>
  </p>
</div>

<a href="https://jiaweing.com"><img src="public/og/index.png" alt="The jiaweing.com home page" width="100%" /></a>

## What's inside

| Page | What it is |
| --- | --- |
| [Home](https://jiaweing.com) | Who I am, what I'm building now, my ventures and an at-a-glance board of numbers |
| [Blog](https://jiaweing.com/blog) | Posts on AI, startups and building software, with read-aloud and a "copy page" menu for LLMs |
| [Projects](https://jiaweing.com/projects) | Everything I've shipped, each with its own page, site photos in light and dark, and links |
| [Setup](https://jiaweing.com/setup) | The hardware, software and tools I use, with search and filters |
| [Books](https://jiaweing.com/books) | A shelf of what I'm reading and have read |
| [UI registry](https://jiaweing.com/ui) | Components you can add to your own app with the shadcn CLI |
| [Skills](https://jiaweing.com/skills) | Two Claude skills for design work: clean interfaces and simple logos |
| [Analytics](https://jiaweing.com/analytics) | Building in public: daily follower growth across YouTube, Twitch, TikTok, Instagram, Threads and X |
| [2026 Wrapped](https://jiaweing.com/2026) | The year in review, with a 3D room to explore at [/2026#room](https://jiaweing.com/2026#room) |
| [Brand kit](https://jiaweing.com/brand) | The name, portraits, colours and type, free to download |

For agents, the site also serves a plain [Markdown profile](https://jiaweing.com/markdown) and an [MCP server](https://jiaweing.com/mcp).

<table>
  <tr>
    <td width="50%"><a href="https://jiaweing.com/blog"><img src="public/og/blog.png" alt="Blog" /></a></td>
    <td width="50%"><a href="https://jiaweing.com/projects"><img src="public/og/projects.png" alt="Projects" /></a></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://jiaweing.com/2026"><img src="public/og/2026.png" alt="2026 Wrapped" /></a></td>
    <td width="50%"><a href="https://jiaweing.com/setup"><img src="public/og/setup.png" alt="Setup" /></a></td>
  </tr>
</table>

## Add a component

Add the registry to your project once, then install any component by name:

```bash
npx shadcn@latest registry add "@jiaweing=https://jiaweing.com/r/{name}.json"
npx shadcn@latest add @jiaweing/code-block
```

Each component's page at [jiaweing.com/ui](https://jiaweing.com/ui) shows a live demo and the command for npm, pnpm, yarn and bun.

## Built with

Next.js 16, React, Tailwind CSS 4, Fumadocs for the content, Motion and Three.js for the moving parts, and Biome (Ultracite) for lint and format. It runs on Bun.

## Run it locally

```bash
git clone https://github.com/jiaweing/portfolio-dex.git
cd portfolio-dex
bun install
bun dev
```

Then open [localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `bun dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run test` | Unit tests |
| `bunx tsc --noEmit` | Type check |
| `bun run check:lines` | Keep every file under 500 lines |
| `bun run registry:check` | Validate and rebuild the UI registry in `public/r` |
| `bun run build:og` | Build, then remake the share cards in `public/og` |

Every pull request runs the type check, tests, line check, registry check and production build. The live site deploys from `master`.
