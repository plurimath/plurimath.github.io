---
title: Contributing
description: Repository layout, local development, and the checks a change must pass.
order: 8
---

Plurimath is an open source project of [Ribose](https://www.ribose.com/). All
repositories are on GitHub under [github.com/plurimath](https://github.com/plurimath).
Contributions are welcome — open an issue to discuss a change before a large
pull request.

## Repositories

| Repository | What it is |
| --- | --- |
| [plurimath](https://github.com/plurimath/plurimath) | The Ruby gem and reference implementation |
| [plurimath-ts](https://github.com/plurimath/plurimath-ts) | Native TypeScript implementation; builds the browser converter |
| [plurimath-rs](https://github.com/plurimath/plurimath-rs) | Rust format facade and numeric evaluation crates |
| [plurimath-py](https://github.com/plurimath/plurimath-py) | Python bindings to the Rust engines |
| [mml](https://github.com/plurimath/mml), [omml](https://github.com/plurimath/omml) | MathML and OMML parsers and builders |
| [amath](https://github.com/plurimath/amath), [latexmath](https://github.com/plurimath/latexmath), [umath](https://github.com/plurimath/umath) | AsciiMath, LaTeX math, and UnicodeMath parsers |
| [plurimath-testsuite](https://github.com/plurimath/plurimath-testsuite) | Shared conformance fixtures |
| [plurimath.github.io](https://github.com/plurimath/plurimath.github.io) | This website |

## Working on the Ruby gem

The Ruby gem is the source of truth for behaviour. Run its test suite and lint
before sending a change:

```sh
bundle install
bundle exec rspec
bundle exec rubocop
```

## Working on this website

The site is built with Astro 7, Vue islands, and Tailwind CSS 4. You need
Node.js 22 or newer and a checkout of the pinned converter submodule.

```sh
git submodule update --init javascript/plurimath-ts
npm ci
npm run build:converter
npm run dev
```

`npm run build` rebuilds the browser converter, builds the site, and emits the
NewsML-G2 blog feed. Before opening a pull request, run the same checks as CI:

```sh
npm run build
npm run check:conformance
npm run test:acceptance
```

- `check:conformance` verifies the required routes, network footer elements,
  and that every internal link resolves.
- `test:acceptance` serves the built site and verifies every route, legacy
  redirect, theme control, blog feed package, and content marker.

### Site structure

- Pages live under `src/pages/`. Guides are Markdown files in
  `src/content/guide/`; blog posts are in `src/content/blog/`; function pages
  are in `src/content/functions/`.
- Function pages are generated from the function catalogue — change the
  generator or its data rather than editing the examples by hand.
- Function pages render each example with native MathML. The rendered previews
  live in `src/data/function-examples.json`; regenerate them after editing a
  function page with `npm run build:function-examples` (needs
  `npm run build:converter` first).
- The number formatter options table in `guide/number-formats.md` is generated
  from `src/data/number-formatter-options.json` (the `option_schema` section of
  plurimath-testsuite's `exports/number-formatter.json`) by
  `node scripts/build-options-reference.mjs`.
- Site search reads `/search-index.json`, generated from the content
  collections by `src/pages/search-index.json.ts`.
- Symbols are rendered from `_data/symbols_list.yml`.
- Legacy static redirects live in `public/` and keep old `.html` URLs working.
- The browser converter is bundled from `javascript/plurimath-ts` by
  `scripts/build-converter.mjs` into the git-ignored `public/javascript/`:
  content-hashed per-notation chunks loaded lazily by the demos
  (`converter-entry-*.js`), the documented stable `plurimath.js` entry
  (a shim to the hashed `plurimath-*.js`), the hashed `parsanol_bg-*.wasm`
  (optimized with `wasm-opt` when available), and
  `src/generated/converter-manifest.js` naming the hashed entry for the site.
  `scripts/copy-mathjax.mjs` copies the self-hosted MathJax component and
  fonts into `public/mathjax/`; both run as part of `npm run build:converter`.

## Pull requests

- Keep a pull request focused on one change.
- Include the tests or fixtures that cover the change.
- Make sure the checks above pass and describe how you verified the result.

## License

Website documentation is licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Software source code
is licensed as stated in each repository.

## Related use cases

- [Why Plurimath](/why-plurimath/) — the positioning and roadmap
- [Solutions](/solutions/) — audience entry points
