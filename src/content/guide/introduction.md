---
title: Introduction
description: What Plurimath is, the common formula model, and the notations it connects.
order: 1
---

Plurimath is a common data model for mathematical representation languages. It
parses a formula written in one notation into a single `Formula` object, then
writes that object out in any supported notation.

A formula written once can be published as MathML on the web, embedded in a Word
document as OMML, or authored in LaTeX math, AsciiMath, or UnicodeMath.

## Why Plurimath

- **Suitability** — Convert mathematical content to the format each tool and
  platform needs.
- **Correctness** — Keep expressions represented accurately for print and
  digital publication.
- **Interoperability** — Move formulas between systems without retyping them.
- **Accessibility** — Reach MathML-based assistive technology and other
  accessible formats.

## Supported notations

| Notation | Read | Write | Notes |
| --- | --- | --- | --- |
| [MathML](https://www.w3.org/Math/) | Yes | Yes | MathML 3 and MathML 4, including intent |
| [OMML](https://devblogs.microsoft.com/math-in-office/officemath/) | Yes | Yes | Microsoft Office Math Markup Language |
| [LaTeX math](https://en.wikibooks.org/wiki/LaTeX/Mathematics) | Yes | Yes | The math subset of LaTeX |
| [AsciiMath](https://asciimath.org) | Yes | Yes | Extended with symbols inherited from LaTeX |
| [UnicodeMath](https://unicodemath.org) | Yes | Yes | UnicodeMath 3.2 (Unicode Technical Note 28) |
| HTML | Yes | Yes | Plain text or HTML markup |
| [UnitsML](https://www.unitsml.org) | Yes | — | Units in formulas; standalone UnitsML is input only |
| [OpenMath](https://www.openmath.org) | Yes | Yes | OpenMath 2 and 3, plus Content MathML |
| PMA | Yes | — | Input only |

Each notation is described in [Notations and formats](/guide/notations/), and
[Conversion matrix](/guide/conversions/) shows how inputs and outputs combine.

## One formula model

```
formula = Plurimath::Math.parse("sin(1)", :asciimath)
formula.to_latex      # => \sin1
formula.to_mathml     # => <math ...>
formula.to_unicodemath
```

Every reader produces the same `Plurimath::Math::Formula` shape. Every writer
takes that shape as input, so conversion is a constant two-step operation
instead of a set of format-to-format translations.

## Implementations

- **Ruby** — the `plurimath` gem is the reference implementation.
- **TypeScript** — `@plurimath/plurimath` is the native TypeScript port and
  powers the [live demo](/demo/) on this site.
- **Rust and Python** — native engines and bindings are under active
  development in `plurimath-rs` and `plurimath-python`.

See [Installation](/guide/installation/) for how to get each one.

## Next steps

- [Installation](/guide/installation/)
- [Quick start](/guide/quickstart/)
- [Using Plurimath (Ruby or JavaScript)](/usage/)
