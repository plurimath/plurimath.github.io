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

### MathML intent

`to_mathml(intent: true)` adds MathML intent attributes. UnicodeMath input can
carry intent information into the conversion; see
[Plurimath now supports MathML intent](/blog/2024-09-18-intent-support/).

### Line breaks

`split_on_linebreak: true` splits MathML and OMML output at each line break.
See [Preserving line breaks across math formats](/blog/2025-04-10-split-on-linebreak/).

### Localized decimals

AsciiMath, LaTeX, HTML, and UnicodeMath input accept a `locale:` option to use
that locale's decimal marker when parsing numbers.

```ruby
Plurimath::Math.parse("1,2", :asciimath, locale: :fr)
```

### Number formatting

Writers accept a number formatter for precise control over how numbers are
presented. See
[Number formatting now supported in formulas](/blog/2024-09-16-formula-number-formatting/).

## Caveats

- AsciiMath does not define every LaTeX symbol. During conversion from LaTeX to
  AsciiMath, a symbol that AsciiMath does not support is returned as its LaTeX
  form. The [symbols](/symbols/) table lists what each notation supports.
- An expression the source parser cannot read, or a writer cannot represent,
  raises an error rather than producing invalid output.
