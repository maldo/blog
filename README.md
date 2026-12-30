# Maldo Blog

A personal blog and interactive projects site for [maldo.dev](https://maldo.dev), built with [Astro](https://astro.build) and styled with Tailwind CSS. Features a terminal-inspired design, dark mode support, blog posts, interactive tools, and static deployment on Cloudflare Workers.

![Astro](https://img.shields.io/badge/Astro-7.x-orange?style=flat-square&logo=astro)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.x-38bdf8?style=flat-square&logo=tailwindcss)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6?style=flat-square&logo=typescript)
![pnpm](https://img.shields.io/badge/pnpm-9.x-f69220?style=flat-square&logo=pnpm)

## ✨ Features

- **⚡ Astro-powered** — Fast, content-focused static site generation
- **🌙 Dark Mode** — Automatic dark mode with localStorage persistence
- **📝 Blog Support** — Markdown-based blog posts with frontmatter and scroll-spy TOC
- **🎮 Interactive Projects** — Kids Coloring Generator, Kids Maze Maker (with 3D play mode), Kids Connect the Dots, and Mortgage Calculator
- **🎨 Tailwind CSS** — Utility-first styling with Typography plugin
- **📱 Responsive** — Mobile-first responsive design
- **🔍 SEO Ready** — Meta tags, canonical URLs, Open Graph / Twitter Cards, sitemap (`/sitemap-index.xml`), and RSS feed (`/rss.xml`)
- **☁️ Cloudflare Workers** — Static-assets-only deployment via `wrangler.jsonc`
- **🧹 Biome** — Fast, modern linting and formatting

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v22.12+)
- [pnpm](https://pnpm.io/) (v9.12.2 required)

### Installation

```bash
# Clone the repository
git clone https://github.com/maldo/blog.git
cd blog

# Install dependencies
pnpm install
```

### Environment Variables

Copy `.env.example` to `.env` if you want to point the Kids Coloring Generator at your own `coloring-api` Worker from [`maldo/dev-apps`](https://github.com/maldo/dev-apps):

```bash
cp .env.example .env
# Set PUBLIC_COLORING_API_URL=https://coloring-api.<your-subdomain>.workers.dev
```

### Development

```bash
# Start the dev server
pnpm dev

# The site will be available at http://localhost:4321
```

### Build & Preview

```bash
# Build for production (includes unit tests and type checking)
pnpm build

# Preview the production build
pnpm preview
```

### Testing

```bash
# Run unit tests with Vitest
pnpm test
```

Unit tests and type/build checks run automatically on pull requests and pushes to `main` via GitHub Actions (`.github/workflows/ci.yml`), and `pnpm build` runs tests before Cloudflare Workers deploys.

### Linting & Formatting

```bash
# Run Biome for linting and formatting
pnpm check
```

## 📁 Project Structure

```
├── .github/workflows/
│   └── ci.yml               # GitHub Actions CI (Biome, Vitest, Astro check/build)
├── public/                  # Static assets (images, favicons, robots.txt)
├── src/
│   ├── assets/              # Source styles, images, and client scripts
│   ├── collections/         # JSON data (menu, experiences, projects)
│   ├── components/          # Astro components
│   ├── data/
│   │   └── blog/            # Blog posts (Markdown files organized by year)
│   ├── layouts/             # Page layouts
│   │   ├── main.astro       # Base layout with SEO metadata and dark mode script
│   │   └── post.astro       # Blog post layout with metadata and TOC
│   ├── lib/                 # Shared helpers and pure logic
│   │   ├── posts.ts         # Post sorting, URLs, dates, and reading time
│   │   └── puzzles/         # Seeded maze, 3D play mode, and connect-the-dots
│   ├── pages/               # Astro pages (file-based routing)
│   │   ├── index.astro      # Homepage
│   │   ├── about.astro      # About page
│   │   ├── posts.astro      # Blog listing
│   │   ├── projects.astro   # Projects showcase
│   │   ├── projects/        # Interactive project pages
│   │   ├── post/            # Dynamic blog post routes
│   │   ├── 404.astro        # Custom terminal 404 page
│   │   └── rss.xml.ts       # RSS 2.0 feed endpoint
│   └── content.config.ts    # Content collection config
├── test/                    # Vitest unit tests
├── AGENTS.md                # Guidance for coding agents
├── astro.config.mjs         # Astro configuration
├── tsconfig.json            # TypeScript configuration
├── vitest.config.ts         # Vitest configuration
└── wrangler.jsonc           # Cloudflare Workers static assets config
```

## ✍️ Writing Blog Posts

Create a new `.md` file in `src/data/blog/<year>/`:

```markdown
---
title: "Your Post Title"
description: "A brief description of your post"
pubDatetime: 2026-01-01
tags: ["tag1", "tag2"]
---

Your content here...
```

### Frontmatter Options

| Field         | Type           | Required | Description       |
| ------------- | -------------- | -------- | ----------------- |
| `title`       | string         | ✅       | Post title        |
| `description` | string         | ✅       | Short description |
| `pubDatetime` | string \| Date | ✅       | Publication date  |
| `slug`        | string         | ❌       | Custom URL slug   |
| `authors`     | string         | ❌       | Post author       |
| `tags`        | string[]       | ❌       | Post tags         |

## 🛠️ Path Aliases

TypeScript path aliases are configured for clean imports:

```typescript
import Layout from "@/layouts/main.astro";
```

- `@/*` → `./src/*`

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

Built with ❤️ by [Maldo](https://x.com/MaldoDev)
