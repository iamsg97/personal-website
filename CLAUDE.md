# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A terminal-themed personal portfolio for Suvadeep Ghoshal. **Next.js 16 (App Router) + TypeScript**, styled entirely with **CSS Modules + CSS custom properties** — deliberately no UI/CSS framework (the terminal aesthetic is the point). Package manager is npm.

> Note: this replaced an earlier React 19 + Vite + TanStack Router + Tailwind/shadcn SPA. That version still exists on the `main` and `feat/re-design` branches if you need to reference it.

## Commands

```bash
npm run dev            # dev server on :3000 (Turbopack)
npm run build          # production build: typecheck + static export to ./out
npm start              # serve the static ./out export locally
npm run lint           # eslint (eslint-config-next, flat config)
npm run format         # prettier --write .
npm run format:check   # prettier --check .
```

There is no test suite. Verification is done by building and driving the running app.

## Architecture

**Rendering model — pure static export (`output: "export"`).** `next build` emits a static site into `out/` for **GitHub Pages (`github.io`)** hosting with zero server runtime. Client Components are limited to the interactive pieces: `Nav`, `ThemeToggle`, `Reveal`, `GithubRepos`, and `ContactForm` (all marked `"use client"`).

**Single-page composition.** `app/page.tsx` stacks section components from `components/sections/` (`Hero`, `About`, `Experience`, `Projects`, `Stack`, `Contact`). Every section except `Hero` is wrapped by `components/Section.tsx`, which renders a terminal-style prompt heading (`suvadeep@web:~ $ <command>`) and frames the body. **`lib/sections.ts` is the source of truth** for section `id`, nav `label`, and heading `command` — the `Nav` scroll-spy, keyboard nav, and each section's heading all read from it, so add/reorder sections there.

**Content is data, not markup.**

- **`content/resume.mdx`** is the growing source of truth for the **Experience, Projects, Stack, and Certifications** sections — YAML frontmatter, parsed and Zod-validated once by `lib/resume.ts` (`getResume()`), which is what those sections import. Adding a project/skill/cert = editing that frontmatter. Certifications are `{ name, done }`: `done: true` → green ✓, `done: false` → amber "in progress" clock (◷).
- `content/profile.ts` holds identity/hero/about/socials plus `aspirations` (exported separately). Aspirations are arrays of parts (`AspirationPart` = string | link) so they can embed inline links — e.g. an internal `#git-remote` anchor (scrolls to the live-repos subsection) and external links. `resumeUrl` uses `basePath` from `lib/site.ts` so subpath hosting on `github.io/<repo>` works seamlessly.

Components are presentational and map over these. Edit content in `content/`, not in components.

**Theming.** Dark/light is driven by `data-theme` on `<html>`. An inline script in `app/layout.tsx` sets it **before first paint** (reads `localStorage.theme`, falls back to `prefers-color-scheme`) to avoid a flash. `ThemeToggle` uses **`useSyncExternalStore`** (not `useState`+effect — the ESLint config forbids `setState` in effects) reading `document.documentElement.dataset.theme`, and dispatches a `themechange` event so the store updates. All colors are CSS variables defined once in `app/globals.css` under `:root` (dark) and `:root[data-theme="light"]`.

**GitHub integration.** `lib/github.ts` fetches public non-fork repos for `iamsg97`, ranked by stars then recency. `Projects` fetches an initial snapshot at build time (using optional `GITHUB_TOKEN` in CI) so static HTML is immediately populated, and `components/GithubRepos.tsx` (client component) refreshes live from the GitHub REST API on mount while preserving `initialRepos` on any failure.

**Contact flow.** `ContactForm` (client) validates inputs with **Zod**, checks a honeypot (`website` field), applies a client-side rate limit, and optionally POSTs JSON to `NEXT_PUBLIC_CONTACT_ENDPOINT` (e.g. Formspree) or Web3Forms (`NEXT_PUBLIC_WEB3FORMS_KEY`). When neither is configured (or on delivery error), the client renders a pre-filled `mailto:` link — so the site is fully functional with zero configuration.

**Static OG/icon.** `app/opengraph-image.tsx` and `app/icon.tsx` (along with `app/robots.ts` and `app/sitemap.ts`) use `export const dynamic = "force-static"` to generate static PNG/XML/TXT assets at build time via `next/og` (Satori). Satori constraints: every `div` with more than one child needs explicit `display: flex`, and `display` only accepts `flex`/`block`/`none`/`contents`/`-webkit-box` — no `inline-block`.

## Conventions

- **Path alias:** `@/*` → repo root (see `tsconfig.json`). Prefer it for cross-directory imports.
- **Styling:** one `*.module.css` next to each component; consume the shared CSS variables — don't hardcode colors. Global helpers (`.wrap`, `.cursor`, `.skip`) live in `app/globals.css`.
- **Prettier:** 2-space, double quotes, semicolons, trailing commas, 100 print width (`.prettierrc`).
- **Accessibility:** monospace prose is capped at `--measure` (74ch); `prefers-reduced-motion` disables the cursor blink and smooth scroll; keep skip-link and focus-visible styles intact.
