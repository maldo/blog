# AGENTS.md

Guidance for coding agents working in the `maldo/blog` repository (`https://maldo.dev`).

## Project Overview

Personal blog and interactive projects site built with **Astro 7** (static output), **Tailwind CSS v4**, **TypeScript**, and **Biome**. Deployed as a static-assets-only **Cloudflare Worker** (`wrangler.jsonc`).

## Runtime & Package Manager

- **Must use pnpm** — pinned as `pnpm@9.12.2` in `package.json`.
- **Node.js >= 22.12.0** — required by Astro 7 (see `.node-version`).

## Development Commands

```bash
# Start development server
pnpm dev
# or
pnpm start

# Build for production (runs Vitest tests and astro check first — also run by Cloudflare Workers Builds)
pnpm build

# Preview production build
pnpm preview

# Run unit tests (Vitest)
pnpm test

# Lint and format code with Biome
pnpm check

# Non-mutating Biome check (used in CI)
pnpm run check:ci

# Type checking only
pnpm astro check
```

`.github/workflows/ci.yml` runs `pnpm run check:ci`, `pnpm test`, and `pnpm astro check && pnpm astro build` on pushes to `main` and pull requests.

Husky + `lint-staged` runs `biome check --write --unsafe --no-errors-on-unmatched` on staged `*.{js,ts,astro,json,css}` files on pre-commit.

## Content Architecture

Blog posts use Astro's Content Layer (`glob` loader) defined in `src/content.config.ts`:

- Collection name: `blog`
- Post location: `src/data/blog/**/*.{md,mdx}` (files prefixed with `_` are ignored; organized in year subdirectories such as `src/data/blog/2023/`)
- Frontmatter schema:
  - Required: `title` (`string`), `description` (`string`), `pubDatetime` (`string | Date`)
  - Optional: `slug` (`string`), `authors` (`string`), `tags` (`string[]`)
- Routed via `src/pages/post/[...slug].astro` at `/post/<year>/<id>`
- Use the shared helpers in `src/lib/posts.ts` (`getSortedPosts`, `postUrl`, `postDate`, `formatDate`, `readingTime`) instead of re-deriving dates or URLs
- Blog listing page at `src/pages/posts.astro` uses `src/components/posts-loop.astro`
- Static JSON data collections live in `src/collections/`: `menu.json`, `experiences.json`, `projects.json`

**Adding a new blog post**: Create a Markdown file in `src/data/blog/<year>/` with the required frontmatter (`title`, `description`, `pubDatetime`).

## Routing & Interactive Projects

- `src/pages/index.astro` — Homepage (`$ neofetch` hero, recent writings + RSS subscribe card, projects grid)
- `src/pages/posts.astro` — Blog listing
- `src/pages/post/[...slug].astro` — Individual blog post pages
- `src/pages/projects.astro` — Projects showcase
- `src/pages/about.astro` — About page and experience timeline (`src/collections/experiences.json`)
- `src/pages/404.astro` — Custom terminal 404 page (`noindex`, served via `not_found_handling: "404-page"` in `wrangler.jsonc`)
- `src/pages/rss.xml.ts` — RSS 2.0 feed (`/rss.xml`) via `@astrojs/rss`
- `@astrojs/sitemap` generates `/sitemap-index.xml` and `/sitemap-0.xml` (referenced in `public/robots.txt`)

Interactive project pages under `src/pages/projects/`:

- `kids-coloring-generator.astro` — Calls the `coloring-api` Cloudflare Worker (`maldo/dev-apps`) configured via `PUBLIC_COLORING_API_URL`. Every character, landscape, and activity ID must stay in sync with `apps/coloring-api/src/schema.ts`. Shared theme lists live in `src/lib/puzzles/themes.ts` (keep those stable because they also feed seeded maze links).
- `kids-maze-maker.astro` — Seeded SVG maze generator (`src/lib/puzzles/maze.ts`, `random.ts`) with a lazy-loaded Three.js 3D play mode (`src/lib/puzzles/maze-3d.ts`).
- `kids-connect-the-dots.astro` — Seeded SVG connect-the-dots generator (`src/lib/puzzles/dots.ts`, `shapes.ts`, `random.ts`).
- `mortgage-calculator.astro` — Client-side EUR mortgage amortization calculator using Chart.js.

## Layout System & SEO

- `src/layouts/main.astro` — Base layout with header, footer, square-grid background, and `src/assets/js/main.js`.
  - Typed props: `title` (required), `description?`, `ogType?` (`"website" | "article"`), `publishedTime?`, `tags?`, `noindex?`.
  - Emits `<meta name="description">`, `<link rel="canonical">` (omitted when `noindex`), RSS autodiscovery (`/rss.xml`), Open Graph tags (plus `article:*` tags on posts), and Twitter Card tags (`@MaldoDev`).
  - Inline pre-paint script applies `.dark` on `<html>` before first paint to prevent flicker (reads `localStorage.getItem("dark_mode")`, falling back to `prefers-color-scheme`).
  - Dark-mode-aware SVG favicon (`/favicon.svg`) plus `/favicon.ico`.
  - Optional env injection points: `HEADER_INJECT` and `FOOTER_INJECT`.
- `src/layouts/post.astro` — Extends `main.astro` with `ogType="article"`, `PostMeta` (date · reading time · tags), and a scroll-spy `Toc` built from `h2`/`h3` headings (sticky sidebar on `xl`, collapsible `<details>` on smaller screens).
- `src/components/page-heading.astro` renders the page `<h1>` on subpages (`/posts`, `/projects`, `/about`, and `/projects/*`).

## Path Aliases

Configured in `tsconfig.json`:

- `@/*` → `./src/*`

Use this in imports, e.g. `import Layout from "@/layouts/post.astro"`.

## Styling & Conventions

- **Tailwind CSS v4** with `@tailwindcss/typography`, wired via `@tailwindcss/vite` in `astro.config.mjs` (no `@astrojs/tailwind` integration or `tailwind.config.mjs`).
- Configured CSS-first in `src/assets/css/main.css` (`@source`, `@plugin`, `@theme`).
- Dark mode uses class-based `dark:` variants declared via `@custom-variant dark` matching `.dark` on `<html>`.
- Theme tokens in `main.css`: semantic teal `accent` (deeper in light mode, brighter in dark mode) — use `text-accent`, `bg-accent`, `border-accent`, `text-accent-contrast` instead of raw teal shades.
- Fonts: self-hosted Geist (`font-sans`) and Geist Mono (`font-mono`) via `@fontsource-variable/*`, imported in `src/layouts/main.astro`.
- Terminal aesthetic: monospace for nav, dates, tags, and small labels; `src/components/prompt.astro` for `$ command` labels; `src/components/terminal.astro` for the dark macOS-style window (always dark in both themes, so use fixed `text-teal-400` inside it rather than `text-accent`).
- Shared candy-colored UI and print styles for the kids projects (`kids-coloring-generator`, `kids-maze-maker`, `kids-connect-the-dots`) live in `src/assets/css/puzzles.css`. `kids-coloring-generator.astro` overrides `@page` to A4 portrait, so `puzzles.css` must load before its scoped styles.
- Code blocks use Shiki's `github-light` / `github-dark` themes (`astro.config.mjs`); `main.css` switches to the dark theme under `html.dark`.
- **Biome** handles linting and formatting (not Prettier/ESLint): tabs, double quotes, semicolons, ES5 trailing commas, 100-char line width.

## Environment & Deployment

- **Cloudflare Workers:** Configured in `wrangler.jsonc` as a static-assets-only Worker serving `./dist` with `not_found_handling: "404-page"`.
- **Environment variables:**
  - `PUBLIC_COLORING_API_URL` — Base URL of the `coloring-api` Worker from `maldo/dev-apps` without trailing slash (see `.env.example`).
  - `HEADER_INJECT` / `FOOTER_INJECT` — Optional raw HTML injected into `<head>` / end of `<body>` in `src/layouts/main.astro`.
