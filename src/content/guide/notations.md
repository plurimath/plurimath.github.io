---
title: Notations and formats
description: The math notations Plurimath reads and writes, and what each one is good for.
order: 4
---

Plurimath works with several math representation languages. The same expression
can be written in each of them; the [conversion matrix](/guide/conversions/)
lists which pairs of reads and writes are available.

## MathML

[MathML](https://www.w3.org/Math/) is the W3C markup language for mathematics on
the web. Plurimath reads and writes MathML 3 and MathML 4, including MathML
intent attributes.

```xml
<math xmlns="http://www.w3.org/1998/Math/MathML" display="block">
  <msup><mi>x</mi><mn>2</mn></msup>
  <mo>+</mo>
  <msup><mi>y</mi><mn>2</mn></msup>
</math>
```

## OMML

Microsoft's Office Math Markup Language ("OfficeMath") is the equation format
inside Word, PowerPoint, and Excel documents.

```xml
<m:oMath>
  <m:sSup>
    <m:e><m:r><m:t>x</m:t></m:r></m:e>
    <m:sup><m:r><m:t>2</m:t></m:r></m:sup>
  </m:sSup>
</m:oMath>
```

## LaTeX math

The math subset of [LaTeX](https://en.wikibooks.org/wiki/LaTeX/Mathematics) is
the most common authoring syntax for scientific writing.

```latex
x^{2} + y^{2}
```

## AsciiMath

[AsciiMath](https://asciimath.org) is a compact plain-text notation designed for
math input in text and web contexts. Plurimath's AsciiMath also accepts symbols
that are allowed in LaTeX but not in plain AsciiMath; the full list is in the
[Plurimath supported symbols](/symbols/).

```text
x^2 + y^2
```

## UnicodeMath

[UnicodeMath](https://unicodemath.org) is the linear math notation specified by
Unicode Technical Note 28 and used by Microsoft Word's equation editor.

```text
x^2+y^2
```

## HTML

Plurimath can read and write plain HTML markup for simple math statements, such
as when converting to accessible web output.

```html
<i>x</i><sup>2</sup> + <i>y</i><sup>2</sup>
```

## UnitsML

[UnitsML](https://www.unitsml.org) represents units of measure in formulas.
Plurimath parses UnitsML expressions and keeps them when converting to the other
notations. Standalone UnitsML is an input only.

## OpenMath and Content MathML

Plurimath can read and write
[OpenMath](https://www.openmath.org) 2 and 3 markup and Content MathML when the
`openmath` gem is available. PMA is accepted as input only.

## Example: one formula in each notation

| Notation | `x^2 + y^2` |
| --- | --- |
| AsciiMath | `x^2 + y^2` |
| LaTeX math | `x^{2} + y^{2}` |
| UnicodeMath | `x^2+y^2` |
| MathML | `<msup><mi>x</mi><mn>2</mn></msup><mo>+</mo><msup><mi>y</mi><mn>2</mn></msup>` |
| OMML | `<m:sSup>…</m:sSup>` |

The [function reference](/functions/) shows every supported function in all
five main notations, and the [symbols](/symbols/) table maps symbols between
them.

## Related use cases

- [Publishing and standards bodies](/solutions/publishing-standards/) — one model across MathML, OMML, LaTeX, AsciiMath, UnicodeMath, and UnitsML
- [Word and Office documents](/solutions/word-office/) — MathML and OMML conversion
- [Accessibility](/solutions/accessibility/) — MathML intent and the accessibility roadmap
