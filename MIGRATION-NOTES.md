# Standard Stack Migration Notes (Issue #81)

Migrated `plurimath.github.io` from **Jekyll + `jekyll-theme-open-project` + AsciiDoc** to the Ribose site standard stack: **Astro 7 · Vite 8 · Vue 3 islands · Tailwind CSS 4**.

## Old → New Mapping

| Old (Jekyll) | New (Astro 7) | Notes |
|---|---|---|
| `_config.yml` + `Gemfile` | `astro.config.mjs` + `package.json` | Static output (`site: https://www.plurimath.org`), `@astrojs/vue`, `@astrojs/sitemap`, `@tailwindcss/vite` |
| `jekyll-theme-open-project` layouts | `src/layouts/BaseLayout.astro`, `src/components/Footer.astro` | SEO meta, Open Graph, Twitter cards, JSON-LD, zero-FOUC theme init |
| `nav-links.html` | `src/components/TheHeader.vue` (`client:load`) | Top nav, social links, mobile menu, light/dark theme toggle |
| `_sass/site.scss` + `assets/css/style.scss` | `src/styles/global.css` | `@import "tailwindcss"`, `@custom-variant dark`, `@theme`, `@layer base` tokens + `[data-theme="dark"]` |
| `index.adoc` + `custom-intro.html` + `javascript/custom-intro.js` | `src/pages/index.astro` + `src/components/HomeDemo.vue` (`client:visible`) | Interactive converter hydrated when scrolled into view |
| `demo.html` + `javascript/demo.js` | `src/pages/demo.astro` + `src/components/FullDemo.vue` (`client:visible`) | Full converter with Swap, MathJax/native, Block/Inline, Display Intent |
| `_posts/*.adoc` | `src/content/blog/*.md` + `src/pages/blog/` | Dated markdown content collection (`newsmlg2`-ready frontmatter) |
| `functions/*.adoc` + `_pages/functions.adoc` | `src/content/functions/*.md` + `src/pages/functions/` | 108 function pages + `DocsNav.astro` sidebar |
| `_pages/symbols.adoc` + `_data/symbols_list.yml` | `src/pages/symbols.astro` | Reads `_data/symbols_list.yml` directly via `js-yaml` |
| `_pages/usage.adoc` | `src/pages/usage.astro` | Static prose |
| `_pages/specs.html` | `src/pages/specs.astro` | Static index |
| `404.html` | `src/pages/404.astro` | Emits `dist/404.html` natively |
| `scripts/build-converter.mjs` → `javascript/plurimath.js` | `scripts/build-converter.mjs` → `public/javascript/plurimath.js` | Served at `/javascript/plurimath.js` in `dist/` |
| `jekyll-sitemap` (`sitemap.xml`) | `@astrojs/sitemap` (`sitemap-index.xml`) | `public/robots.txt` updated to point to `sitemap-index.xml` |

## Island Hydration Map

- `TheHeader.vue` (`client:load`): interactive at first paint on every page (theme toggle, mobile menu).
- `HomeDemo.vue` (`client:visible`): homepage live converter; hydrates when scrolled into view.
- `FullDemo.vue` (`client:visible`): `/demo/` interactive converter.
- All prose pages (`/usage/`, `/functions/**`, `/blog/**`, `/symbols/`, `/specs/`, `/404.html`): zero framework JS.

## Theming

- `BaseLayout.astro` runs an inline `<script is:inline>` in `<head>` before first paint to read `localStorage.getItem('theme')` (falling back to `prefers-color-scheme: dark`) and set `data-theme="light" | "dark"` on `<html>`.
- `TheHeader.vue` provides the `.theme-toggle` button and persists user choice in `localStorage`.
- `src/styles/global.css` defines CSS custom properties on `:root` and `[data-theme="dark"]` plus `@custom-variant dark`.

## Routes Preserved

- `/`
- `/usage/`
- `/functions/` and all 108 `/functions/<name>/` routes
- `/symbols/`
- `/blog/` and all 11 `/blog/YYYY-MM-DD-<slug>/` routes (preserving the exact live canonical URLs)
- `/specs/`
- `/demo/`
- `/javascript/plurimath.js`
- `/assets/blog/2023-08-15_plurimath_latex_constants.pdf`
- `/404.html`

## Verification

- Acceptance suite: `node tests/acceptance/run.mjs` (`134/134 passed`).
- CI workflows: `.github/workflows/ci.yml` (PR acceptance check), `.github/workflows/build_deploy.yml` (Astro build + GitHub Pages deploy), `.github/workflows/links.yml` (lychee link check against `dist/**/*.html`).

## Follow-ups

- Issue #79 (`newsmlg2` spoke emission): `src/content/blog/*.md` already has dated markdown with `title`, `description`, `date`, `authors`, `categories`, `canonicalPath`, and `schemaType`.
