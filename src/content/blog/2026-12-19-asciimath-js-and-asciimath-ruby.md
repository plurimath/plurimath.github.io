---
title: 'AsciiMath and Asciimath: the JavaScript renderer and the Ruby gem'
description: 'AsciiMath has two widely used implementations: the original JavaScript renderer and the Ruby asciimath gem. They read the same notation, and differ in places worth knowing.'
date: '2026-12-19T12:00:00.000Z'
categories:
  - plurimath
  - using
authors:
  - name: Plurimath contributors
excerpt: 'AsciiMath has two widely used implementations: the original JavaScript renderer and the Ruby asciimath gem. They read the same notation, and differ in places worth knowing.'
canonicalPath: /blog/2026-12-19-asciimath-js-and-asciimath-ruby/
schemaType: BlogPosting
---

## Two implementations, one name

[AsciiMath](https://asciimath.org) is a plain-text notation for mathematics.
Two implementations carry most of its use: the JavaScript renderer and the
Ruby gem. They are easy to confuse, because their names differ by one
letter's case.

**AsciiMath** (capital M) is the notation and its original JavaScript
implementation, `ASCIIMathML.js` — "a compact JavaScript program that
translates simple calculator-style math expressions on a webpage to
MathML", in the words of its
[repository](https://github.com/asciimath/asciimathml). The asciimath.org
site recommends [MathJax](https://www.mathjax.org) for rendering formulas,
whose AsciiMath input follows the same notation.

**Asciimath** (lowercase M, as it is often written in older discussion) is
the Ruby gem [`asciimath`](https://github.com/asciidoctor/asciimath),
maintained by the Asciidoctor project. It is "an AsciiMath parser and
MathML/LaTeX generator written in pure Ruby": it parses a formula into an
abstract syntax tree and generates MathML, LaTeX, and experimental HTML,
with symbol tables you can extend.

## The grammar is a sketch

The grammar published at asciimath.org is a short Backus-Naur sketch. It
lists the shape of an expression — symbols, brackets, `_` and `^`, `frac`,
`sqrt`, and so on — and leaves parts of the vocabulary to prose. There is
no formal specification that both implementations are tested against, so
each fills in the corners for itself: how a superscript groups its
operands, where a unary minus binds, when parentheses are kept.

## Where the outputs differ

Run the same formulas through both implementations and they often agree.
On a sample of 58 formulas, the JavaScript renderer (ASCIIMathML.js 2.5.2)
and the Ruby gem (asciimath 2.0.6) gave the same MathML after normalising
the wrapper element in 22 cases. In 14 more the only difference was the
placement of `<mrow>` grouping elements, which does not change how the
formula reads. The remainder differ in structure or in a symbol.

Here are some of those differences.

### Functions are identifiers or operators

For `sin x`, the JavaScript renderer writes `<mo>sin</mo>` — an operator —
while the Ruby gem writes `<mi>sin</mi>` — an identifier. The Ruby gem's
changelog records marking standard functions as identifiers as an
intentional change. Both are valid MathML, and the choice changes how the
name is styled and read aloud.

### Grouping around unary signs and superscripts

`(-2)/-3` is a fraction whose numerator and denominator are both negative.
The JavaScript renderer writes the fraction with `-3` as the whole
denominator. The Ruby gem splits the minus from its 3: the denominator
becomes just the minus sign and the 3 is left outside the fraction.

A similar difference appears for `cos^-1 x`. The JavaScript renderer
raises `cos` to the power `−1`. The Ruby gem binds the exponent to the
minus sign alone, and the 1 and the x follow the power.

### Parentheses inside an exponent

For `2^(f_3(x)/5)` the JavaScript renderer keeps the exponent as the
fraction `f_3(x)` over `5`. In the Ruby gem the parentheses around the `x`
disappear: `f_3` attaches to the 2's exponent and the fraction becomes
`x/5`. Both differences come from the same place — the grammar sketch
does not spell out how the tokens group when an exponent contains a
function call.

### Accents and their attributes

For `bar x`, `vec x`, `dot x` and similar, both write an `<mover>` with
`accent="true"`. The JavaScript renderer also marks the accent symbol
`stretchy="true"`, so it can grow over a long base, and uses a combining
hat (`̂`) for `hat`. The Ruby gem does not add the stretchy attribute and
writes a plain `^` as the accent. The brace accents show a parallel
difference: the JavaScript renderer writes plain `<mover>` and `<munder>`,
while the Ruby gem adds `accent` and `accentunder`.

### Small symbol differences

`norm(x)` uses the double vertical line `‖` in the JavaScript renderer and
the parallel `∥` in the Ruby gem. `a := b` keeps the two characters `:=`
in the JavaScript output and uses the single character `≔` in the Ruby
gem. `a mod b` writes `mod` as an operator in the JavaScript renderer and
as an identifier in the Ruby gem. `color(red)(x)` keeps the colour name
`red` in the JavaScript renderer while the Ruby gem resolves it to
`#ff0000`. And a matrix gets a `columnlines="none"` attribute from the
JavaScript renderer that the Ruby gem does not write.

## What this means for a conversion tool

Neither implementation is the notation's definition. The Ruby gem's
parser is an approximation of the JavaScript one, built from the same
grammar sketch, and the two are not conformance-tested against each
other. That is why the same formula can come out with slightly different
MathML depending on which library produced it.

Plurimath takes a different starting point: its AsciiMath reader is the
`amath` parser, driven by a grammar compiled into a checksummed artifact.
The [specification register](/docs/) states its AsciiMath surface in
PM 1005 against the asciimath.org definition as the baseline, and lists
where Plurimath extends it — the uncertainty forms, the UnitsML channel,
and additional tokens. The notation guide lists the supported
[notations and formats](/guide/notations/) and the
[symbol table](/symbols/) is available for lookup.

When your formula needs to look the same on the page as it did in the
source, it helps to know which of the two AsciiMath implementations you
are feeding — and what the other one might have done with the same
input.
