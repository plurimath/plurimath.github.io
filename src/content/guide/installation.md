---
title: Installation
description: Install Plurimath for Ruby, TypeScript and JavaScript, Python, Rust, the browser, or the command line.
order: 2
---

Plurimath ships as a family of packages that share one formula model. The Ruby
gem is the reference implementation; the TypeScript port runs natively on
Node.js and in the browser; the Python bindings wrap the Rust engines; and the
Rust crates expose the parser, writers, and numeric evaluator. Every runtime
reads the same notations and writes the same outputs.

## Runtimes at a glance

| Runtime | Package | Install | Requires |
| --- | --- | --- | --- |
| Ruby | [`plurimath`](https://rubygems.org/gems/plurimath) on RubyGems | `gem install plurimath` | Ruby 3.2+ |
| TypeScript / JavaScript | [`@plurimath/plurimath`](https://www.npmjs.com/package/@plurimath/plurimath) on npm | `npm install @plurimath/plurimath` | Node.js 22+ |
| Python | [`plurimath`](https://pypi.org/project/plurimath/) on PyPI | `pip install plurimath` | Python 3.10+ |
| Rust | [`plurimath-facade`](https://crates.io/crates/plurimath-facade), [`plurimath-numeric`](https://crates.io/crates/plurimath-numeric) | `cargo add plurimath-facade` | Rust 1.95 |
| Browser | [`/javascript/plurimath.js`](https://www.plurimath.org/javascript/plurimath.js) + `parsanol_bg.wasm` | `<script type="module">` | WebAssembly support |
| Command line | `plurimath` from the Ruby gem or the npm package | see [Command line](/guide/cli/) | — |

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

The gem brings the notation parsers as dependencies:
[`mml`](https://github.com/plurimath/mml) for MathML,
[`omml`](https://github.com/plurimath/omml) for OMML,
[`amath`](https://github.com/plurimath/amath) for AsciiMath,
[`latexmath`](https://github.com/plurimath/latexmath) for LaTeX math,
[`umath`](https://github.com/plurimath/umath) for UnicodeMath, and
[`openmath`](https://github.com/plurimath/openmath) for OpenMath and Content
MathML.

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

The package also exposes per-format subpaths — `@plurimath/plurimath/asciimath`,
`/latex`, `/mathml`, `/html`, `/omml`, `/unicodemath`, and `/core` — so an
application that only needs one notation does not pull in the others. Each
format subpath exports both directions (`parseLatex`, `toLatex`). The package
ships the `plurimath` command (see [Command line](/guide/cli/)), an `evaluate`
and `evaluateResult` API, and optional WebAssembly entries. See
[API usage](/usage/) for the full surface.

## Python

The `plurimath` wheel on PyPI binds the Rust engines through PyO3. It requires
Python 3.10 or later and installs one abi3 wheel per platform.

```sh
pip install plurimath
```

```python
import plurimath

formula = plurimath.parse("sin(1)", "asciimath")
print(formula.to_latex())
```

`parse(text, input_format)` returns a `Formula`; `to_asciimath()`,
`to_latex()`, `to_mathml()`, `to_omml()`, `to_unicodemath()`, and `to_html()`
write it out. Format coverage is still in progress: the wheel refuses anything
it has not ported with a typed `unported_capability` error rather than
guessing. `plurimath.evaluate(request)` evaluates serialized numeric, quantity,
and GUM requests. See the
[plurimath-python README](https://github.com/plurimath/plurimath-python) for
the request profiles and the qualified format list.

## Rust

Two crates are published on crates.io:

| Crate | Library | Purpose |
| --- | --- | --- |
| [`plurimath-facade`](https://crates.io/crates/plurimath-facade) | `plurimath_facade` | Parse formulas into the Plurimath common model and render them through the source-backed writers |
| [`plurimath-numeric`](https://crates.io/crates/plurimath-numeric) | `plurimath_numeric` | Evaluate numeric, quantity, and GUM JSON requests |

```sh
cargo add plurimath-facade
```

```rust
let model = plurimath_facade::parse("a/b", "asciimath").unwrap();
let result = plurimath_facade::request_json(
    br#"{"op":"parse","format":"asciimath","input":"x+y"}"#,
);
```

Both crates expose JSON entry points and a version-1 C ABI implemented as owned
result/free functions; each request carries its options explicitly. The format
facade is still filling out its input and writer coverage. The workspace is
built with Rust 1.95; see the
[plurimath-rs README](https://github.com/plurimath/plurimath-rs).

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

## Command line

Both the Ruby gem and the npm package install a `plurimath` command. They share
the `convert` action but take different option names:

```sh
plurimath convert --from asciimath --to mathml formula.txt       # npm package
plurimath convert -i "sqrt(x^2 + y^2)" -f asciimath -t mathml    # Ruby gem
```

See [Command line](/guide/cli/) for the full option list and exit codes.

## Next steps

- [Quick start](/guide/quickstart/)
- [Notations and formats](/guide/notations/)
- [Using Plurimath (Ruby, JavaScript, Python, Rust)](/usage/)
