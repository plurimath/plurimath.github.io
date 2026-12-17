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

Any supported input can be written to any supported output because all readers
produce the same formula model.

## TypeScript and JavaScript

```js
import Plurimath from "@plurimath/plurimath";

const formula = new Plurimath("x^2", "asciimath");
console.log(formula.toLatex());       // x^{2}
console.log(formula.toHtml());        // <i>x</i><sup>2</sup>
console.log(formula.toUnicodemath()); // x^(2)
```

The constructor accepts `asciimath`, `latex`, `mathml`, `html`, `unicode`,
`omml`, and `unitsml`. Writers are `toAsciimath`, `toLatex`, `toMathml`,
`toHtml`, `toOmml`, and `toUnicodemath`.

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

## Next steps

- [Notations and formats](/guide/notations/)
- [Function reference](/functions/)
- [Try the live demo](/demo/)
