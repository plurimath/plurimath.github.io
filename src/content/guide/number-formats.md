---
title: Number formats
description: Format the numbers in formulas and standalone values by locale, grouping, notation, base, and publishing authority.
order: 6
---

Plurimath formats numbers at render time: decimal and grouping markers,
digit grouping, precision and significant digits, scientific or engineering
notation, non-decimal bases, and the conventions of a publishing authority.
Ruby and TypeScript share the option vocabulary; the Python and Rust engines
expose the subset their current coverage supports.

## Format numbers in a formula

Pass a formatter to any writer:

```ruby
formula = Plurimath::Math.parse('\sum_{i=1}^{10000} i^2121221', :latex)
formatter = Plurimath::Formatter::Standard.new
formula.to_latex(formatter: formatter)
# => '\sum_{i = 1}^{10,000} i^{2,121,221}'
```

Or configure a default formatter for every formula:

```ruby
Plurimath.configure do |config|
  config.number_formatter = Plurimath::Formatter::Standard.new
end

Plurimath::Math.parse("10000 + 2000", :asciimath).to_latex
# => "10,000 + 2,000"
```

A `formatter:` passed to a writer takes precedence over the configured default.

## Two formatter profiles

| Profile | Class | Use it for |
| --- | --- | --- |
| Standard | `Plurimath::Formatter::Standard` | Formulas and standalone numbers; a comprehensive default option set |
| Base | `Plurimath::NumberFormatter` | Locale-first formatting of standalone numbers |

The option vocabulary is defined in
`Plurimath::Formatter::OptionSchema` (`lib/plurimath/formatter/option_schema.rb`),
which `Plurimath::Formatter::Standard::DEFAULT_OPTIONS` derives from; every
engine mirrors the same schema (`option_schema` in plurimath-testsuite's
`exports/number-formatter.json`).

### Standard profile

```ruby
options = {
  fraction_group_digits: 2,
  fraction_group: ".",
  group_digits: 2,
  decimal: ";",
  group: ",",
}
formatter = Plurimath::Formatter::Standard.new(locale: :hy, options: options, precision: 2)
Plurimath::Math.parse("2121221.3434", :latex).to_latex(formatter: formatter)
# => "2,12,12,21;34"
```

`precision` truncates the fraction rather than rounding it. Use `significant`
or `digit_count` for a rounded digit budget.

### Base profile

```ruby
formatter = Plurimath::NumberFormatter.new(:fr)
formatter.localized_number("1234.56789")
# => "1 234,56789"

formatter = Plurimath::NumberFormatter.new(:en)
formatter.localized_number("1234.56789", locale: :de, precision: 6)
# => "1.234,567890"
```

`localized_number(number, locale:, precision:, format:)` accepts per-call
overrides. `format:` is a hash of the same options as the standard profile:

```ruby
Plurimath::NumberFormatter.new(:en).localized_number(
  "1234.56789",
  format: {
    decimal: "x",
    group_digits: 2,
    group: "'",
    fraction_group_digits: 3,
    fraction_group: ",",
  },
)
# => "12'34x567,89"
```

## Options

<!-- BEGIN GENERATED number-formatter-options -->
| Option | Default | What it does |
| --- | --- | --- |
| `fraction_group_digits` | `3` | Digits per fraction group |
| `exponent_sign` | unset | :plus marks positive exponents |
| `fraction_group` | `"'"` | Fraction grouping delimiter |
| `number_sign` | unset | :plus adds a leading + to positive numbers |
| `notation` | `:basic` | :basic, :e, :scientific, or :engineering; the last three switch the notation renderer, anything else renders the localized number |
| `padding` | `"0"` | Pad the integer part (the first character of the string is used) |
| `group_digits` | `3` | Digits per integer group |
| `secondary_group_digits` | `0` | Width of every group above the least significant (CLDR 3-2-2, e.g. en-IN) |
| `minimum_grouping_digits` | `1` | Leave shorter numbers ungrouped (CLDR) |
| `hanging` | `:isolate` | Keep a lone leading group (1 234) or fold it (1234, BIPM SI Brochure) |
| `significant` | `0` | Significant digits to show; rounded |
| `digit_count` | `0` | Total digits (integer and fraction) |
| `precision` | unset | Decimal places kept; truncated, not rounded |
| `decimal` | `"."` | Decimal point symbol |
| `group` | `","` | Integer grouping delimiter |
| `times` | `"x"` | Multiplication symbol for scientific and engineering notation |
| `e` | `"e"` | Exponent symbol for :e notation |
| `base` | `10` | Numeric base: 2, 8, 10, or 16 |
| `base_prefix` | unset | Prefix for non-decimal bases (0b, 0o, 0x by default) |
| `base_postfix` | unset | Postfix for non-decimal bases |
| `padding_digits` | `0` | Pad the integer part to this many digits |
| `padding_group_digits` | `0` | Pad the integer part to this many grouped digits (cannot be combined with padding_digits) |
| `hex_capital` | unset | Uppercase hexadecimal digits (true, :numbers_only) |
<!-- END GENERATED number-formatter-options -->

Two reserved keys travel beside them: `authority` selects a number authority
(`metanorma`, `iso-80000-1`, `iso-2533`, `itu`, `si-brochure`, `plain`) and
`format` names one of its named formats.

Count options accept an integer or its string form. An invalid value raises
`Plurimath::ConfigurationError`. The
[number formatter post](/blog/2024-07-09-number-formatter/) works through each
option.

## Notation and base

Scientific, engineering, and exponent notation, and non-decimal bases, are
rendered structurally in the markup formats instead of as flat text:

```ruby
formatter = Plurimath::Formatter::Standard.new(options: { base: 16 })
Plurimath.configuration.number_formatter = formatter

formula = Plurimath::Math.parse("255", :asciimath)
formula.to_asciimath   # => "ff_(16)"
formula.to_latex       # => "\\mathrm{ff}_{16}"
formula.to_html        # => "ff<sub>16</sub>"
formula.to_mathml      # => <msub><mn>ff</mn><mn>16</mn></msub>
```

With `notation: :scientific` and `exponent_sign: :plus`, MathML renders the
`× 10^exp` part as an `<mrow>` with a `<mo>×</mo>` and an `<msup>`, while
e-notation stays a flat `<mn>` element. The same formatter can be passed per
call: `formula.to_latex(formatter: formatter, authority: "iso-2533", format: "iso-5")`.

## Locales

Two different things are locale-aware:

- **Parsing** — `Plurimath::Math.parse("1,2", :asciimath, locale: :fr)` reads
  the locale's decimal marker for AsciiMath, LaTeX, HTML, and UnicodeMath
  input. See the [Conversion matrix](/guide/conversions/#localized-decimals).
- **Formatting** — locales select decimal and grouping symbols. Supported
  locales live in `Plurimath::Formatter::SupportedLocales::LOCALES` (96
  locales, sourced from the Unicode CLDR data).

```ruby
Plurimath::NumberFormatter.new(:en).localized_number(
  "1234567.89",
  format: { group_digits: 2 },
)
# => "1,23,45,67.89"
```

The symbol layers resolve in a fixed order: the locale's symbols, then a number
authority, then the caller's options, a `localize_number`/`string_format`
template, and the per-call `format:` hash — each layer overrides the ones
before it.

## Number authorities

An authority typesets numbers under a published convention:

```ruby
formatter = Plurimath::Formatter::Standard.new(
  options: { authority: "iso-2533", format: "iso-5" },
)
formatter.localized_number("12345.6789")
# => "1,234 6 +4"
```

The available authorities are `metanorma`, `iso-80000-1` (named format `en`),
`iso-2533` (`iso-5`, `iso-6`, and `nodecimal`), `itu`, `si-brochure`, and
`plain`. An unknown authority or format name raises
`Plurimath::ConfigurationError`.

## Numbers whose digits must not change

A measurement uncertainty states its digits: the GUM concise form `1.230(4)`
means u = 0.004. Digit budgets would change the statement, so
`NumberFormatter#exact_number` applies the separators and grouping without
`precision`, `significant`, `digit_count`, padding, base, or notation:

```ruby
formatter = Plurimath::NumberFormatter.new(:en, authority: "iso-2533", format: "iso-5")

formatter.localized_number("1.230")  # => "1,230 0 +0"
formatter.exact_number("1.230")      # => "1,230"
```

## TypeScript, Python, and Rust

In TypeScript the formatter is a `formatter` render option on the subpath
writers:

```js
import { parseAsciimath } from "@plurimath/plurimath/asciimath";
import { toLatex } from "@plurimath/plurimath/latex";

const formula = parseAsciimath("1234567.891");

toLatex(formula, { formatter: { options: { groupDigits: 2, group: "," } } });
// => "1,23,45,67.891"

toLatex(formula, {
  formatter: { profile: "base", locale: "de", localizerSymbols: { groupDigits: 2 } },
});
// => "1.23.45.67,891"
```

The option names are the camelCase form of the Ruby vocabulary (`groupDigits`,
`fractionGroupDigits`, `numberSign`, `exponentSign`, `basePrefix`, ...). The
standard profile (the default) takes `locale`, `options`, `precision`, and
`stringFormat`; `profile: "base"` takes `locale`, `precision`,
`localizeNumber`, `localizerSymbols`, `authority`, and `format`.

In Python, pass `formatter_options` to a writer:

```python
formula.to_latex(formatter_options={"options": {"base": 2}})
```

The Rust facade accepts the formatter in the `options` object of the `write`
request; see the [plurimath-facade README](https://github.com/plurimath/plurimath-rs).

## Next steps

- [Conversion matrix](/guide/conversions/)
- [API usage](/usage/)
- [Number formatting support in Plurimath](/blog/2024-07-09-number-formatter/)
- [Number formatting now supported in formulas](/blog/2024-09-16-formula-number-formatting/)

## Related use cases

- [Publishing and standards bodies](/solutions/publishing-standards/) — number authorities for standards output
- [Scientific units and quantities](/solutions/units-quantities/) — SI Brochure formatting and UnitsML
