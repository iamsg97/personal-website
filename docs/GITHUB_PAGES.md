# Hosting on GitHub Pages (`github.io`)

The site builds as a pure static export (`output: "export"` into `./out`) and
deploys for free to **GitHub Pages** via GitHub Actions — zero servers, zero
containers, and zero ongoing infrastructure maintenance.

## How it works

1. **Static export (`out/`)**: `npm run build` pre-renders the entire site
   (including `robots.txt`, `sitemap.xml`, `icon.png`, and `opengraph-image.png`)
   as static files.
2. **Base path & canonical URL**: `.github/workflows/cd.yml` uses
   `actions/configure-pages@v5` so `NEXT_PUBLIC_BASE_PATH` and
   `NEXT_PUBLIC_SITE_URL` are derived automatically:
   - Default project site: `https://iamsg97.github.io/personal-website/`
     (`basePath` = `/personal-website`)
   - User site (`iamsg97.github.io` repo) or custom domain (e.g.
     `www.suvadeepghoshal.dev`): root `/` (`basePath` = `""`)
3. **Live GitHub repos**: `Projects` fetches public repos at build time (using
   `GITHUB_TOKEN` in CI) so initial HTML has real repos immediately, and
   `GithubRepos` refreshes them client-side on mount (plus `cd.yml` runs on a
   daily cron to keep the baked-in snapshot fresh).
4. **Contact form**: Validates with Zod and applies a honeypot + client-side
   rate limit. Optionally posts directly to a static-friendly form backend
   (`CONTACT_ENDPOINT` for Formspree/Basin/custom or `WEB3FORMS_KEY` for
   Web3Forms), and falls back gracefully to a pre-filled `mailto:` link when
   unconfigured.

## One-time repository setup

1. In GitHub: **Settings → Pages → Build and deployment → Source**, select
   **GitHub Actions**.
2. Merge to `main` (or run **Actions → CD → Run workflow**) to publish.

## Optional: Direct contact form delivery (without `mailto:` fallback)

By default, submitting the contact form when no endpoint is set opens a
pre-filled `mailto:` link. To send messages directly in-page for free:

- **Formspree**: create a free form at <https://formspree.io>, then set the
  repository variable:
  ```bash
  gh variable set CONTACT_ENDPOINT --body "https://formspree.io/f/your-form-id"
  ```
- **Web3Forms**: create a free access key at <https://web3forms.com>, then set:
  ```bash
  gh variable set WEB3FORMS_KEY --body "your-public-access-key"
  ```

## Optional: Custom domain (`suvadeepghoshal.dev`)

To serve GitHub Pages on `www.suvadeepghoshal.dev`:

1. In **Settings → Pages → Custom domain**, enter `www.suvadeepghoshal.dev`
   and enable **Enforce HTTPS**.
2. At your DNS provider (Spaceship), point `www` (`CNAME`) to
   `iamsg97.github.io` (and optionally configure apex forwarding or `A` records
   to GitHub Pages IPs).
3. Re-run the `CD` workflow (`actions/configure-pages` automatically switches
   `base_path` to `""` and `origin` to `https://www.suvadeepghoshal.dev`).
