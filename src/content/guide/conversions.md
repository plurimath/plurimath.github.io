---
title: Conversion matrix
description: Which inputs convert to which outputs, and the options that shape the result.
order: 5
---

Plurimath parses every supported input into one formula model, so each notation
can be converted to any other notation. The matrix below shows the six main
notations.

| From / To | AsciiMath | LaTeX | MathML | OMML | UnicodeMath | HTML |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| **AsciiMath** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **LaTeX math** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **MathML** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **OMML** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **UnicodeMath** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **HTML** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

UnitsML can be read as input and carried through the other writers (all six
output notations work with it; standalone UnitsML has no writer). OpenMath 2/3
and Content MathML can be read and written, and PMA is input only. See
[Notations and formats](/guide/notations/).

## Conversion options

The writers and parsers accept options for common cases.

### Display style

MathML and OMML outputs accept `display_style:` to switch between display and
inline styling.

```ruby
formula.to_mathml(display_style: false)
formula.to_omml(display_style: false)
```

The TypeScript writers take the same option:

```js
toMathml(formula, { displayStyle: false });
```

### MathML intent

`to_mathml(intent: true)` adds MathML intent attributes. UnicodeMath input can
carry intent information into the conversion; see
[Plurimath now supports MathML intent](/blog/2024-09-18-intent-support/).

### Line breaks

`split_on_linebreak: true` splits MathML and OMML output at each line break,
so a multi-line calculation becomes one equation per line instead of a single
run-on formula. See
[Preserving line breaks across math formats](/blog/2025-04-10-split-on-linebreak/).

```ruby
Plurimath::Math.parse("a = b \\\\ c = d", :latex)
  .to_mathml(split_on_linebreak: true)
```

### Localized decimals

AsciiMath, LaTeX, HTML, and UnicodeMath input accept a `locale:` option to use
that locale's decimal marker when parsing numbers.

```ruby
Plurimath::Math.parse("1,2", :asciimath, locale: :fr)
```

### Number formatting

Writers accept a number formatter for precise control over how numbers are
presented — grouping, precision, scientific and base notation, and number
authorities. The full option list and examples are in
[Number formats](/guide/number-formats/).

### Errors

Two different failures are reported separately:

- a **parse error** means the input could not be read;
- a **render error** means the formula was read, but this writer will not
  produce an output for it.

In Ruby, unreadable input raises `Plurimath::Math::ParseError`, and invalid
formatter options raise `Plurimath::ConfigurationError` or
`Plurimath::Errors::InvalidNumber`. In TypeScript every error extends
`PlurimathError` and carries a stable `code` — `ParseError`
(`PARSE_ERROR`), `RenderError` (`RENDER_ERROR`), `UnsupportedFormatError`,
`InvalidTypeError`, `UnsupportedFeatureError`, and `ParseOptionError`. Branch
on the code rather than on `instanceof` when a caller may load two copies of
the package. The command line reports the same failures through exit codes; see
[Command line](/guide/cli/).

## Caveats

- AsciiMath does not define every LaTeX symbol. During conversion from LaTeX to
  AsciiMath, a symbol that AsciiMath does not support is returned as its LaTeX
  form. The [symbols](/symbols/) table lists what each notation supports.
- An expression the source parser cannot read, or a writer cannot represent,
  raises an error rather than producing invalid output.

## Related use cases

- [Publishing and standards bodies](/solutions/publishing-standards/) — deterministic conversion for standards output
- [Word and Office documents](/solutions/word-office/) — MathML and OMML conversion options
