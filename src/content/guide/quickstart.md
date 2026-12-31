---
title: Quick start
description: Parse a formula and convert it to any supported notation in Ruby, TypeScript, or on the command line.
order: 3
---

## Parse a formula

`Plurimath::Math.parse(string, type)` reads a formula and returns a
`Plurimath::Math::Formula`. The `type` names the input notation.

```ruby
require "plurimath"

formula = Plurimath::Math.parse("sin(1)", :asciimath)
```

Accepted input types are `:asciimath`, `:latex`, `:mathml`, `:omml`,
`:unicode`, `:html`, `:unitsml`, `:openmath`, `:content_mathml`, and `:pma`.
Note that UnicodeMath is `:unicode` in Ruby, and `unicode` in the TypeScript
constructor.

## Convert to another notation

Call the writer for the notation you want on the same formula object:

```ruby
formula.to_latex        # => "\\sin1"
formula.to_mathml       # => "<math ...>"
formula.to_omml
formula.to_unicodemath
formula.to_asciimath
formula.to_html
formula.to_openmath
formula.to_content_mathml
```

Readers produce the same formula model; render it through the writers the library supports. PMA and standalone UnitsML are input-only and have no writers.

## TypeScript and JavaScript

```js
import Plurimath from "@plurimath/plurimath";

const formula = new Plurimath("x^2", "asciimath");
console.log(formula.toLatex());       // x^{2}
console.log(formula.toHtml());        // <i>x</i><sup>2</sup>
console.log(formula.toUnicodemath()); // x^(2)
```

The constructor accepts `asciimath`, `latex`, `mathml`, `html`, `unicode`,
`omml`, and `unitsml` (the lower-level parser API also accepts PMA input). Writers are `toAsciimath`, `toLatex`, `toMathml`,
`toHtml`, `toOmml`, and `toUnicodemath`. Writer options are passed as the
second argument: `toMathml(formula, { displayStyle: false, intent: true,
splitOnLinebreak: true })`.

## Python

```python
import plurimath

formula = plurimath.parse("x^2", "asciimath")
print(formula.to_latex())   # x^{2}
```

`parse(text, input_format)` returns a `Formula`; the writers are the same six
`to_*` methods. Python format coverage is being filled in; an operation that
has not been ported raises a typed `unported_capability` error.

## Options

- `locale:` (Ruby) / `locale` (TypeScript) reads a locale's decimal marker when
  parsing AsciiMath, LaTeX, HTML, and UnicodeMath input.
- `display_style:` switches MathML and OMML between display and inline style.
- `split_on_linebreak:` splits MathML and OMML output at each line break.
- `intent:` adds MathML intent attributes to MathML output.
- A number formatter controls grouping, precision, notation, and bases; see
  [Number formats](/guide/number-formats/).

## Errors

An unreadable formula raises a parse error; a formula the writer cannot
represent raises a render error. In Ruby these are
`Plurimath::Math::ParseError` and `Plurimath::Error` subclasses; in TypeScript
every error extends `PlurimathError` and carries a stable `code`
(`ParseError` → `PARSE_ERROR`, `RenderError` → `RENDER_ERROR`,
`UnsupportedFeatureError`, `InvalidTypeError`, `UnsupportedFormatError`).

## Command line

The TypeScript package installs a `plurimath` command:

```sh
printf 'frac(1)(2)' | plurimath convert --from asciimath --to mathml
plurimath convert --from latex --to asciimath formula.tex
```

The Ruby gem also ships a `plurimath` command with different option names:

```sh
plurimath convert -i "sqrt(x^2 + y^2)" -f asciimath -t mathml
```

See [Command line](/guide/cli/) for the full option list.

## Evaluate a formula

```ruby
Plurimath::Math.parse("sqrt(a^2 + b^2)", :asciimath).evaluate(a: 3, b: 4)
# => 5.0
```

The TypeScript package exports `evaluate(formula, bindings)` and
`evaluateResult` for the same numeric evaluation.

## Next steps

- [Installation](/guide/installation/) for every runtime
- [Notations and formats](/guide/notations/)
- [Number formats](/guide/number-formats/)
- [Function reference](/functions/)
- [Try the live demo](/demo/)

## Related use cases

- [Developers and APIs](/solutions/developers/) — runtime selection and install commands
- [AI and LLM pipelines](/solutions/ai-pipelines/) — host-side deterministic conversion
