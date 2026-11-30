# suvadeep-portfolio

A terminal-themed personal portfolio — text-first, monospace, keyboard-friendly.
Built with **Next.js (App Router) + TypeScript** and hand-written CSS Modules
(no UI framework), exported as a static site for **GitHub Pages (`github.io`)**.
Content is drawn from my résumé, and the projects section shows live repos from
GitHub.

## Stack

- **Next.js 16** (App Router, `output: "export"` static site generation) + **TypeScript** (strict)
- **CSS Modules** + CSS custom-property theming (dark / light) — no CSS framework
- **JetBrains Mono** via `next/font`
- **Zod** for client-side contact form validation (with optional Formspree / Web3Forms endpoint and `mailto:` fallback)
- Live GitHub data via the REST API (baked in at build time + refreshed client-side)

## Getting started

```bash
npm install
npm run dev                  # http://localhost:3000
```

The site runs fully without any environment variables — the contact form falls
back to a `mailto:` link and the GitHub section uses the unauthenticated API.

## Scripts

| Command                                      | What it does                                                       |
| -------------------------------------------- | ------------------------------------------------------------------ |
| `npm run dev`                                | Start the dev server on :3000                                      |
| `npm run build`                              | Production static export (`out/`) + typecheck                      |
| `npm start`                                  | Serve the static `out/` build locally                              |
| `npm run lint`                               | ESLint                                                             |
| `npm run format`                             | Prettier write                                                     |
| `npm run format:check`                       | Prettier check                                                     |
| `./scripts/version.sh <major\|minor\|patch>` | Bump the release version, commit, and tag                          |
| `./scripts/version.sh build`                 | Print a build-metadata version for the current commit (used by CD) |

## Environment

All variables are optional:

| Variable                       | Purpose                                                               |
| ------------------------------ | --------------------------------------------------------------------- |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Optional form POST endpoint (e.g. Formspree). Unset → `mailto:`       |
| `NEXT_PUBLIC_WEB3FORMS_KEY`    | Optional Web3Forms public access key (alternative to endpoint above)  |
| `GITHUB_TOKEN`                 | Optional — raises the GitHub API rate limit during build-time fetch   |
| `NEXT_PUBLIC_SITE_URL`         | Canonical URL used for metadata / OG / sitemap (auto-set in Pages CD) |
| `NEXT_PUBLIC_BASE_PATH`        | Subpath prefix when hosted at `/<repo>` (auto-set in Pages CD)        |

## Editing content

Content lives under [`content/`](./content) — edit those, not the components:

- **`resume.mdx`** — the growing source of truth for **experience, projects,
  tech stack, and certifications** (YAML frontmatter). Add a project / skill
  group / cert here and the site updates. Certifications use `done: true`
  (earned → green ✓) or `done: false` (in progress → yellow clock).
- `profile.ts` — name, tagline, about, aspirations (with inline links), socials
- `lib/sections.ts` — section order + terminal-style headings

## CI/CD

- **CI** (`.github/workflows/ci.yml`): every PR into `main` runs format check,
  lint, and `next build` static export verification.
- **CD** (`.github/workflows/cd.yml`): every push to `main` (and daily cron)
  builds the static export via `actions/configure-pages`, deploys to **GitHub
  Pages**, and publishes a GitHub Release on code pushes.

## Deploy

The production target is **GitHub Pages (`github.io`)** — see
[`docs/GITHUB_PAGES.md`](./docs/GITHUB_PAGES.md) for the setup guide (one-time
Pages setting, optional Formspree/Web3Forms contact delivery, and optional custom
domain).
