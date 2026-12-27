---
title: Introducing Plurimath
description: Plurimath is created to convert between multiple math representational languages, including MathML, LaTeX math, OMML and AsciiMath.
date: '2023-08-11T16:00:00.000Z'
categories:
  - plurimath
  - introduction
authors:
  - name: Ronald Tse
    email: tse@ribose.com
    use_picture: assets
    social_links:
      - https://www.linkedin.com/in/rhtse/
      - https://github.com/ronaldtse
excerpt: Plurimath is created to convert between multiple math representational languages, including MathML, LaTeX math, OMML and AsciiMath.
canonicalPath: /blog/2023-08-11-introducing-plurimath/
schemaType: BlogPosting
---

## Background

Many math representational languages are in current use, and they all do a great
job of representing math in formulas.

The commonly used _presentational math languages_ include:

- [MathML 3.0](https://www.w3.org/TR/MathML3/) (Presentational MathML)
- [LaTeX math (amsmath package)](https://en.wikibooks.org/wiki/LaTeX/Mathematics)
- [Microsoft Office Math Markup Language (OMML) "OfficeMath"](https://devblogs.microsoft.com/math-in-office/officemath/)
- [AsciiMath (JavaScript)](http://asciimath.org) and [Asciimath (Ruby)](https://github.com/asciidoctor/asciimath)

While they mostly can achieve the same presentational output, these languages
are based on different data models on how they understand math syntax. A formula
represented in one of them cannot be easily converted into each other in a
roundtrip fashion.

> **Note:** Asciimath is a math input language created to output MathML, so while it easily converts into MathML, the reverse is not always straightforward.

> **Note:** There is "AsciiMath" (capital "M"), the original implementation of AsciiMath, and "Asciimath" (lowercase "M"), the AsciiMath implementation in Ruby by the Asciidoctor project. The syntaxes they support are slightly different and their behaviors are incompatible. A topic for another blog post.

## Need for math conversion

Backtracking a bit — the Plurimath project was created due to the need from
the [Metanorma](https://www.metanorma.org) standards authoring suite.

Metanorma is widely used by standardization bodies to create standards, and the
accurate representation of math is a foremost priority in these standards.

One interesting fact in math publication, is that different publication formats
are bound different math presentational languages, lending to different
challenges in rendering math:

- PDF: MathML is typically used to render math into graphics. PDF 2.0
  specifically accepts MathML 2 as input, but doesn't render them.

- HTML: MathML is now increasingly the default choice due to growing native
  browser support. However, many people still use LaTeX math with MathJax.

- Word: Word only supports OMML, Microsoft's version of math presentation.

- LaTeX: Only LaTeX math input is supported, and is typically rendered into PDF.

Different bodies create publications using different workflows and standardize
on different publication formats.

Since Metanorma has to produce an identical math presentation across multiple
formats, we created Plurimath to solve this problem.

## Consolidated math representation model

Wait... isn't that just Content MathML?

True, a complete semantic model for math, such as Content MathML, and
OpenMath, can technically be the answer.

However, notice that all the math representation languages we listed out
are _presentation math languages_, which means that they are meant to only
represent the look of the math formula, not provide the underlying meaning
of a math formula.

This is easiest illustrated by the multiplication operator. In a formula
"ab", two variables placed adjacent to each other typically mean a
multiplied by b, but could also take on other meanings depending on the context.
In a _semantic math language_, this issue is resolved by directly encoding the
desired mathematical operator to the variables, such as illustrated as
"times(a, b)".

In order to allow conversion between these various presentational math languages,
we have to first create a data model that accommodates the most complex features
of this language collection, and then link this data model back to each
presentational language. This is the consolidated math representation
model that we have created for Plurimath.

## Why one model instead of many converters

The alternative to a common model is pairwise conversion, and its cost is
arithmetical rather than theoretical. Six notations converted directly between
one another need thirty converters — and each of them has to know about both
sides, so a change in one notation touches five implementations. Every new
notation adds another set of converters to and from everything else.

A common model changes the shape of that problem. Each notation needs exactly
two things: a *reader* that turns its text into the common formula object, and
a *writer* that turns the formula object back into its text. Conversion is then
always the same two steps —

```text
input notation ──▶ reader ──▶ Formula (common model) ──▶ writer ──▶ output notation
```

— and the conversion matrix comes for free: nine readers and seven writers give
every reader/writer pair, instead of thirty hand-written paths. A new notation is
one reader and one writer, not a new row and column of converters.

Plurimath today reads MathML, OMML, LaTeX math, AsciiMath, UnicodeMath, HTML,
UnitsML, OpenMath and PMA, and writes AsciiMath, LaTeX, MathML, OMML,
UnicodeMath, HTML and OpenMath. The full matrix, including which options apply
where, is on the [conversion matrix](/guide/conversions/) page.

## A conversion, end to end

The API is deliberately the same shape in every notation. Parse with the input
notation's name, then call the writer you need:

```ruby
formula = Plurimath::Math.parse("sin(1)", :asciimath)

formula.to_latex       # => \sin1
formula.to_mathml      # => <math ...>
formula.to_omml
formula.to_unicodemath
formula.to_asciimath
formula.to_html
```

Every writer takes the same formula object, so an application that has to
publish to three formats parses once and writes three times — and the three
outputs agree with each other because they came from the same object, not
because three converters happened to agree.

## The same formula in five notations

What that means in practice is easiest to see on one formula. `x^2 + y^2`
parsed from AsciiMath writes out as:

| Notation | `x^2 + y^2` |
| --- | --- |
| AsciiMath | `x^2 + y^2` |
| LaTeX math | `x^{2} + y^{2}` |
| UnicodeMath | `x^2+y^2` |
| MathML | `<msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><msup><mi>y</mi><mn>2</mn></msup>` |
| OMML | `<m:sSup>…</m:sSup>` |

The differences are the point. One notation writes braces around an exponent,
one writes a space around the operator, one needs an explicit element for the
superscript. An author should not have to know all of that — and a publishing
pipeline should not have to reimplement it for each pair of formats. The
[function reference](/functions/) shows every supported function in all five
notations, and the [symbol table](/symbols/) maps symbols between them.

## What the model has to carry

A conversion model is only as good as the awkward cases it survives, and in math
those cases are specific. Each of them became a piece of Plurimath's surface,
and most of them a post of their own:

- **Symbols.** The notations do not agree on which symbols exist, or on how a
  symbol is spelled. Plurimath's [symbol table](/symbols/) covers 1,435 symbols
  across AsciiMath, LaTeX, UnicodeMath, MathML and OMML, and its AsciiMath
  reader accepts the symbols LaTeX allows but plain AsciiMath does not — so a
  formula does not have to be rewritten before it can be converted. See
  [Coverage of LaTeX math symbols in dedicated math fonts](/blog/2023-08-14-font-coverage-latex-symbols/).
- **Functions and structures.** Fractions, roots, matrices, cases, fences,
  accents, under/oversets, n-ary operators with limits: the
  [function reference](/functions/) documents 108 of them, with the spelling each
  notation uses.
- **Layout.** A calculation's line breaks carry meaning, and running steps
  together loses it. `split_on_linebreak` turns each step into its own equation
  on export — see
  [Preserving line breaks across math formats](/blog/2025-04-10-split-on-linebreak/).
- **Numbers.** Decimal markers and digit grouping are locale facts, not
  formatting afterthoughts: a `locale:` option reads them on input, and the
  writers accept a number formatter. See
  [Number formatting support in Plurimath](/blog/2024-07-09-number-formatter/) and
  [Number formatting now supported in formulas across all math representation languages](/blog/2024-09-16-formula-number-formatting/).
- **Meaning.** Presentation alone leaves a screen reader guessing whether `d` is
  a differential or a variable. MathML's `intent` attributes carry that hint,
  and Plurimath writes them — see
  [Plurimath now supports MathML intent](/blog/2024-09-18-intent-support/).
- **Units.** A quantity in a standard is a number with a unit, not a bare
  number. UnitsML can be read as input and carried through every writer — see
  [UnitsML support in Plurimath](/blog/2024-04-08-unitsml/).
- **Newer input languages.** UnicodeMath 3.2 is read and written — see
  [UnicodeMath support in Plurimath](/blog/2024-04-04-unicodemath/).

## The model is specified, not only implemented

A converter that exists only as code can only be argued with by reading it. The
common model is therefore written down: the
[specification register](/specs/) publishes the formal specifications of the
math model, the uncertainty model, the format interfaces, evaluation and the
notations, alongside the standards each notation comes from — MathML 3 and 4,
OMML (ECMA-376), and the rest. That is what makes a disagreement about a
conversion a question with an answer: the register says what the model should
have produced, and the implementation can be wrong against it.

## Journey

Math was never an afterthought in Metanorma. Fortuitously, in a way that fortune
favors the prepared, we already have created a set of unidirectional
converters for selected pairs of languages.

These include:

- [omml2mathml](https://github.com/plurimath/omml2mathml) (converts OMML into MathML)
- [mathml2asciimath](https://github.com/plurimath/mathml2asciimath) (converts MathML into AsciiMath)
- [latexmath](https://github.com/plurimath/latexmath) (converts LaTeX math input into MathML)
- [html2asciimath](https://github.com/plurimath/html2asciimath) (converts HTML "fake math" into AsciiMath)

This previous portfolio, though, clearly did not cover all language pairs and
conversion directions. Those four libraries were four cells of the matrix, each
unidirectional, each with its own idea of what a formula is.
Based on these implementations, we embarked on the Plurimath project that
consolidates all functionality of these libraries into a unified implementation.

## Availability and usage

[Plurimath](https://github.com/plurimath/plurimath) is currently published as a
Ruby library ([plurimath at Rubygems](https://rubygems.org/gems/plurimath)) that
provides a central interface for conversion of multiple math representation
languages, including:

- Presentational MathML 3.0
- Microsoft Office Math Markup Language
- AsciiMath
- LaTeX math
- HTML math

And it's available today.

## The runtimes today

The Ruby gem is the reference implementation, and it is no longer the only way
to use the model. The same readers and writers now run in four runtimes and in
the browser:

| Runtime | Package | Notes |
| --- | --- | --- |
| Ruby | `plurimath` gem | The reference implementation; Ruby 3.2 or later |
| TypeScript / JavaScript | `@plurimath/plurimath` on npm | Native TypeScript port; Node.js 22+ and browsers |
| Python | `plurimath` on PyPI | PyO3 bindings to the Rust engines; Python 3.10+ |
| Rust | `plurimath` on crates.io | Format facade and numeric evaluator, JSON entry points and a C ABI |
| Browser | [`/javascript/plurimath.js`](/javascript/plurimath.js) | WebAssembly build of the TypeScript port; powers the [live demo](/demo/) |
| Command line | `plurimath convert` | Shipped by the Ruby gem and the npm package |

The browser module is the one that closes the loop this post started with: a
page can import the converter, call `initialize()` once to load the WebAssembly
engine, and convert formulas without a server round trip — which is what the
[demo](/demo/) on this site does.

Two honest caveats come with the spread. Format coverage is not identical in
every runtime yet: the Python package refuses an operation it has not ported
with a typed `unported_capability` error rather than guessing, and the Rust
crate's coverage is still filling out. And the earlier npm releases were an
Opal-compiled build of the Ruby gem — from version 1.0, `@plurimath/plurimath`
is the native TypeScript implementation.

Installation and first conversions for every runtime are on
[Using Plurimath](/usage/).

## From the command line

Not every conversion belongs in a program. Both the Ruby gem and the npm
package install a `plurimath` command, so a shell script or a Makefile can
convert without a Ruby or Node file:

```sh
plurimath convert -i "sqrt(x^2 + y^2)" -f asciimath -t mathml
plurimath convert -i "x^2 + y^2" -f asciimath -t mathml -d true
plurimath convert -p formula.txt -f asciimath -t unicodemath
```

The options follow the ones the writers take — display style, splitting on line
breaks, the OpenMath version — and `-m` prints the converted equation as a
display tree, which is the quickest way to see what the model made of an input.
With the optional `lasem` backend installed, `plurimath render` rasterizes or
vectorizes a formula to SVG, PNG, PDF or PostScript. The TypeScript CLI's
`convert` takes `--from` and `--to`; the
[command line guide](/guide/cli/) lists both.

## What conversion does not do

It is worth being precise about the boundary, because a converter that
overpromises is worse than one that states its limits.

Plurimath converts *presentation*. It does not decide that "ab" means a times
b, and it does not turn a presentational formula into a semantic one — that
would require a semantic model and an author willing to provide the meaning. It
does not typeset: where a long expression should wrap, and whether the equals
signs in a derivation align, remain decisions for the document and the math
renderer. And it does not make a document accessible by itself — but writing
MathML, with intent attributes where the meaning is known, is what assistive
technology consumes.

Round-tripping deserves its own caveat. Converting a formula into another
notation and back is not guaranteed to reproduce the input byte for byte,
because the notations do not express the same things: a symbol that LaTeX has
may have no plain AsciiMath spelling at all, and a reader that refused it would
narrow the formula silently. That is why Plurimath's AsciiMath accepts the
symbols LaTeX allows, and why the [symbol table](/symbols/) is published — it
is the honest list of what can be carried between notations and what cannot.

## Moving forward

There are many more topics about interoperability of math representations,
such as Unicode coverage of math symbols, font coverage of Unicode math,
and rendering ambiguity. The Plurimath team shall address them in a future
series of posts.

That series is now well underway — the symbol, font, UnicodeMath, UnitsML,
number-formatting, intent and line-break posts above are all part of it, and
the [functions reference](/functions/), the [symbol table](/symbols/) and the
[conversion matrix](/guide/conversions/) are kept current as the notations
grow.

In the meantime, try Plurimath out — any feedback would be greatly appreciated!
