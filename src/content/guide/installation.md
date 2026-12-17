---
title: Installation
description: Install the Ruby gem, the TypeScript package, or load the browser module.
order: 2
---

## Ruby

Plurimath requires Ruby 3.2 or later. Add the gem to your application's
`Gemfile`:

```ruby
gem "plurimath"
```

Then run `bundle install`, or install it directly:

```sh
gem install plurimath
```

The gem brings in the notation parsers as dependencies: `mml` for MathML,
`omml` for OMML, `amath` for AsciiMath, `latexmath` for LaTeX math, and
`umath` for UnicodeMath.

## TypeScript and JavaScript

The `@plurimath/plurimath` package is the native TypeScript implementation. It
requires Node.js 22 or later and provides both ESM and CommonJS entries.

```sh
npm install @plurimath/plurimath
```

```js
import Plurimath from "@plurimath/plurimath";

const formula = new Plurimath("x^2", "asciimath");
console.log(formula.toLatex()); // x^{2}
```

The package also exposes per-format subpaths, such as
`@plurimath/plurimath/asciimath` and `@plurimath/plurimath/latex`, so an
application that only needs one notation does not pull in the others. It also
ships a `plurimath` command for converting files and pipelines; see
[Command line](/guide/cli/).

## Browser module

This website publishes a browser build of a pinned
[`plurimath-ts`](https://github.com/plurimath/plurimath-ts) revision at
`/javascript/plurimath.js`, together with its WebAssembly engine at
`/javascript/parsanol_bg.wasm`. Initialize the engine once before converting:

```html
<script type="module">
  import Plurimath, { initialize } from "https://www.plurimath.org/javascript/plurimath.js";

  await initialize();
  const formula = new Plurimath("x^2", "asciimath");
  console.log(formula.toLatex());
</script>
```

The same module powers the [live demo](/demo/) on this site. Load
`plurimath.js` and `parsanol_bg.wasm` from the same directory so the engine URL
resolves.

## Python and Rust

The Python bindings (`plurimath-python`, built with PyO3 over the Rust
engines) and the Rust crates (`plurimath-rs`) are under active development.
See their repositories for build instructions and the current format support.

## Next steps

- [Quick start](/guide/quickstart/)
- [Using Plurimath (Ruby or JavaScript)](/usage/)
