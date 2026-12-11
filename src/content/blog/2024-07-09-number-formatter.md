---
title: Number formatting support in Plurimath
description: Plurimath now offers precise control over how numbers are presented, enhancing both readability and precision using the newly implemented number formatting feature.
date: '2024-07-09T16:00:00.000Z'
categories:
  - plurimath
  - using
authors:
  - name: Suleman Uzair
    email: sulemanuzair600@gmail.com
    social_links:
      - https://github.com/suleman-uzair/
  - name: Ronald Tse
    email: tse@ribose.com
    use_picture: assets
    social_links:
      - https://www.linkedin.com/in/rhtse/
      - https://github.com/ronaldtse
excerpt: Plurimath now offers precise control over how numbers are presented, enhancing both readability and precision using the newly implemented number formatting feature.
canonicalPath: /blog/2024-07-09-number-formatter/
schemaType: BlogPosting
---

## Introduction

Number formatting is an essential aspect of presenting numerical data in a way
that is consistent with regional conventions and user preferences.
There are myriad number formatting conventions and standards that are
widely used in various cultures and fields.

Plurimath now supports number formatting, allowing precise control over how
numbers are presented, enhancing both readability and precision using the newly
implemented number formatting feature.

## Number formatting

### Traditional conventions

Different cultures, orthographies and organizations have different conventions
for formatting numbers.

These include practices on how to represent decimal points, digit grouping,
digit grouping separators, and various mathematical notations.

<dl>
<dt>Decimal point symbol</dt>
<dd>In the United States, a full stop (<code>.</code>) is used as the decimal point separator, while in many European countries, a comma (<code>,</code>) is used instead.</dd>
<dt>Digit grouping delimiter</dt>
<dd>In the United States, numbers are often grouped in sets of three digits using commas, such as 1,234,567.89. In some European countries, numbers are grouped using periods, such as 1.234.567,89, or a thin space, such as 1 234 567,89.</dd>
<dt>Digit grouping practices</dt>
<dd>In Western cultures, numbers ahead of the decimal are often grouped threes. Numbers behind the decimal are less standardized, but are often grouped in sets of two or three.</dd>
<dt>Mathematical notation</dt>
<dd>In scientific and engineering contexts, numbers are often formatted using scientific notation, which expresses numbers as a coefficient multiplied by a power of 10. For example, the number 123,456,789 can be expressed in scientific notation as 1.23456789 x 10^8.</dd>
</dl>

### Standardized conventions

Standardization organizations have established standards for number formatting
to ensure uniformity and accuracy.

The [SI system (International System of Units)](https://www.bipm.org/en/measurement-units),
by the [BIPM (Bureau International des Poids et Mesures)](https://www.bipm.org),
specifies rules regarding the decimal point symbol, digit grouping delimiter and
digit groupings.

[ISO 80000-2](https://www.iso.org/standard/64973.html), the international standard
for quantities and units, used by all ISO and IEC standards, also provides
guidelines for number formatting in a different manner than the SI system.

## Plurimath number formatting

To address these needs, Plurimath now allows precise control over how
numbers are presented through its number formatting feature.

Plurimath's number formatter allows users to format numbers based on locale,
ensuring that the formatting adheres to regional conventions and enhances both
readability and precision.

## Using the number formatter

### General

The number formatting feature is implemented in the `Plurimath::NumberFormatter`
class, which allows users to re-use a single formatter class for formatting
multiple numbers.

A simple two-step process to format numbers:

1. Create a new `Plurimath::NumberFormatter` object, passing the desired locale
   and overriding options as arguments.

2. Call the `localized_number` method on the formatter object, passing the
   number to be formatted as a string and any additional options.

The final formatted number is formatted according to the following configuration
priority, ordered from highest to lowest precedence:

1. The `format` hash given to `Plurimath::NumberFormatter#localized_number`
2. The `localize_number` string in the creation of a `Plurimath::NumberFormatter`
3. The `localizer_symbols` hash in the creation of a `Plurimath::NumberFormatter`
4. The **default configuration** of the locale of the `Plurimath::NumberFormatter`

### Creating a number formatter

The `NumberFormatter` is used to format numbers based on the locale and the
formatting configuration provided.

Syntax:

**Syntax for creating a `Plurimath::NumberFormatter` object**

```ruby
formatter = Plurimath::NumberFormatter.new(
  <locale-symbol>,                    # mandatory (1)
  localize_number: <localize-string>, # optional (2)
  localizer_symbols: <format-hash>    # optional (3)
)
```

1. The locale to be used for number formatting.
2. String with a specific sequence of characters to define the number
formatting. Use only one of `localize_number` or `localizer_symbols`.
3. Hash containing relevant options for number formatting, as the
[format options hash](#localizer_symbols). Use only one of `localize_number` or
`localizer_symbols`.

Where,

<dl>
<dt><code>&lt;locale-symbol&gt;</code></dt>
<dd>(mandatory) The locale to be used for number formatting. Accepted values are listed in the <code>Plurimath::Formatter::SupportedLocales::LOCALES</code> constant.</dd>
<dt><code>localize_number: &lt;localize-string&gt;</code></dt>
<dd>(optional) A string containing a specific sequence of characters that defines the number formatting. Use either <code>localize_number</code> or <code>localizer_symbols</code> to set the number formatting pattern. See <a href="#localize_number"><code>localize_number</code></a> for details.</dd>
<dt><code>localizer_symbols: &lt;format-hash&gt;</code></dt>
<dd>(optional) A hash containing the relevant options for number formatting. Use either <code>localize_number</code> or <code>localizer_symbols</code> to set the number formatting pattern. See <a href="#localizer_symbols">format options hash</a> for details.</dd>
</dl>

**Creating a `Plurimath::NumberFormatter` object using the `:en` locale**

```ruby
formatter = Plurimath::NumberFormatter.new(:en)
# => #<Plurimath::NumberFormatter:0x00007f8b1b8b3b10 @locale=:en>
```

### Configuring the number formatter

The `Plurimath::NumberFormatter` object can be configured using either the
`localize_number` or `localizer_symbols` options.

<a id="localizer_symbols"></a>

#### Via "format options" using `localizer_symbols`

The `localizer_symbols` key is used to set the number formatting pattern
through a Hash object containing specified options.

This Hash object is called the "format options Hash".

Available options are explained below.

> **Note:** Each option takes an input of a certain specified type (`String` or `Numeric`). Using an input type other than the specified type will result in errors or incorrect output.

The values passed to `localizer_symbols` persist as long as the initialized
`NumberFormatter` instance is accessible. It is therefore useful in scenarios
when configuration will be static or changes are not required very often.

<dl>
<dt><code>decimal</code> (<code>String</code> value)</dt>
<dd>Symbol to use for the decimal point. Accepts a character.</dd>
</dl>

**Using the ',' "comma" symbol as the decimal point**

```
"32232.232" => "32232,232"
```

**Using the '.' "full stop" symbol as the decimal point**

```
"32232.232" => "32232.232"
```

<dl>
<dt><code>digit_count</code> (<code>Numeric</code> value)</dt>
<dd>Total number of digits to render, with the value truncated. Accepts an integer value.</dd>
</dl>

**Specifying a total of 6 digits in rendering the number**

```
"32232.232" => "32232.2"
```

<dl>
<dt><code>group</code> (<code>String</code> value)</dt>
<dd>Delimiter to use between groups of digits specified in <code>group_digits</code>. Accepts a character. (default is not to group digits.)</dd>
</dl>

**Using the unicode thin space (THIN SPACE, U+2009) as the grouping delimiter**

```
"32232.232" => "32 232.232"
```

<dl>
<dt><code>group_digits</code> (<code>Numeric</code> value)</dt>
<dd>Number of digits to group the integer portion, grouping from right to left. Accepts an integer value. (default is 3 in most locales.)</dd>
</dl>

**Using the unicode thin space as the grouping delimiter, and grouping every 2 digits**

```
"32232.232" => "3 22 32.232"
```

<dl>
<dt><code>fraction_group</code> (<code>String</code> value)</dt>
<dd>Delimiter to use between groups of fractional digits specified in <code>fraction_group_digits</code>. Accepts a character.</dd>
</dl>

**Using the unicode thin space as the fraction grouping delimiter**

```
"32232.232131" => "32232.232 131".
```

<dl>
<dt><code>fraction_group_digits</code> (<code>Numeric</code> value)</dt>
<dd>Number of digits in each group of fractional digits, grouping from left to right. Accepts an integer value.</dd>
</dl>

**Using the unicode thin space as the fraction grouping delimiter, and grouping every 2 fraction digits**

```
"32232.232131" => "32232.23 21 31"
```

<dl>
<dt><code>significant</code> (<code>Numeric</code> value)</dt>
<dd>Sets the number of significant digits to show, with the value rounded.</dd>
</dl>

<dl>
<dt><code>notation</code> (<code>String</code> value)</dt>
<dd>Specifies the mathematical notation to be used. Accepts the following values.</dd>
</dl>

<dl>
<dt><code>e</code></dt>
<dd>Use exponent notation.</dd>
</dl>

**Example of using exponent notation**

```
1.23456789e8
```

<dl>
<dt><code>scientific</code></dt>
<dd>Use scientific notation.</dd>
</dl>

**Example of using scientific notation**

```
1.23456789 × 10⁸
```

<dl>
<dt><code>engineering</code></dt>
<dd>Use engineering notation, where the exponent of ten is always selected to be divisible by three to match the common metric prefixes.</dd>
</dl>

**Example of using engineering notation**

```
123.456789 × 10⁶
```

<dl>
<dt><code>e</code> (<code>String</code> value)</dt>
<dd>Symbol to use for exponents in E notation (default value <code>E</code>). (used in the mode: <code>e</code> only).</dd>
</dl>

**Using the lowercase 'e' symbol as the exponent symbol**

```
3.2232232e5
```

<dl>
<dt><code>times</code> (<code>String</code> value)</dt>
<dd>Symbol to use for multiplication where required by the notation (used in the modes: <code>scientific</code> and <code>engineering</code>). Defaults to <code>×</code>.</dd>
</dl>

**Using the '·' "middle dot" symbol as the multiplication symbol**

```
32.232232 · 104
```

<dl>
<dt><code>exponent_sign</code> (<code>String</code> value)</dt>
<dd>Whether to use a plus sign to indicate positive exponents, in exponent-based notation (used in the modes: <code>e</code>, <code>scientific</code>, <code>engineering</code>). Legal values are:</dd>
</dl>

<dl>
<dt><code>plus</code></dt>
<dd>The <code>+</code> symbol is used.</dd>
</dl>

**Using the plus sign to indicate positive exponents**

```
32.232232 × 10⁺⁴
```

<dl>
<dt><code>number_sign</code> (<code>Symbol</code> value)</dt>
<dd>Specify whether to use a plus sign to explicitly denote positive numbers. Legal values are:</dd>
</dl>

<dl>
<dt><code>plus</code></dt>
<dd>The <code>+</code> symbol is used.</dd>
</dl>

**Using the plus sign to indicate positive numbers**

```
+32.232232
```

These options are to be grouped under a single Hash object.

**Format options Hash for `localizer_symbols`**

```ruby
{
  decimal: ",",             # replaces the decimal point with the passed string
  group_digits: 2,          # groups integer part into passed integer
  group: "'",               # places the string between grouped parts of the integer
  fraction_group_digits: 3, # groups fraction part into passed integer
  fraction_group: ",",      # places the string between grouped parts of the fraction
}
```

<a id="localize_number"></a>

#### Via the `localize_number` option

The `localize_number` option accepts a formatting pattern specified as a string,
using the hash symbol `#` to represent a digit placeholder.

The `localize_number` option is useful when you want to format numbers in a
specific way that is not covered by the `localizer_symbols` option.

A sample value of `\#,\##0.\### \###` is interpreted as the following
configuration in the [format options hash](#localizer_symbols):

<dl>
<dt><code>group</code></dt>
<dd>This parameter is set to the very first non-hash character before 0. If there is no non-hash character before <code>#</code>+<code>0</code>, then the default group delimiter will be nil. In this example, it is <code>,</code>.</dd>
<dt><code>group_digits</code></dt>
<dd>This parameter is set to the "count of all hashes + 1" (including the zero). Minimum 1 hash symbol is required. In this example, <code>##0</code> sets the value to 3.</dd>
<dt><code>decimal</code></dt>
<dd>This parameter is set to the character immediately to the right of <code>0</code>. This is mandatory. In this example, it is <code>.</code>.</dd>
<dt><code>fraction_group_digits</code></dt>
<dd>This parameter is set to "count of all the hashes right next to decimal". Minimum 1 hash symbol is required. In our example, <code>\###</code> sets the value to 3.</dd>
<dt><code>fraction_group</code></dt>
<dd>This parameter is set to the first character after <code>fraction_group_digits</code>. If there is no non-hash character after <code>fraction_group_digits</code>, it is set to nil. In this example it is <code>' '</code> (a space).</dd>
</dl>

**Formatting a number using the `localize_number` option**

```ruby
formatter = Plurimath::NumberFormatter.new(:en, localize_number: "#,##0.### ###")
formatter.localized_number("1234.56789")
# => "1,234.568 9"
```

### Formatting a number using `NumberFormatter`

The `localized_number` method is used to format a number given a
`NumberFormatter` instance.

Syntax:

**Syntax for `localized_number`**

```ruby
formatter.localized_number(
  <number>,                      # mandatory (1)
  locale:    <locale-symbol>,    # optional (2)
  precision: <precision-number>, # optional (3)
  format:    <format-hash>       # optional (4)
)
```

1. `number`: (mandatory) The number to be formatted. Value should be a Numeric,
i.e. Integer, Float, or BigDecimal.

2. `locale-symbol`: (optional) The locale to be used for number formatting. Value
is a symbol.
Overrides the locale set during the creation of the `NumberFormatter` object. If
not provided, the locale of the `NumberFormatter` instance will be used.

3. `precision-number`: (optional) The number of decimal places to round the number
to. If not provided, the precision will be set to the input's decimal digits
count.

4. `format-hash`: (optional) A Hash containing the relevant options for number
formatting, that overrides the `localizer_symbols` configuration of the
`NumberFormatter`.
Takes a Hash in the form of the [format options hash](#localizer_symbols).

<dl>
<dt><code>precision: &lt;precision-number&gt;</code></dt>
<dd>Number of fractional digits to render. Accepts an integer value.</dd>
</dl>

**Specifying a precision of 6 digits**

```
"32232.232" => "32232.232000"
```

**Formatting a number using the `localized_number` method for the English locale**

```ruby
formatter = Plurimath::NumberFormatter.new(:en)
formatter.localized_number("1234.56789")
# => "1,234.56789"
```

**Formatting a number using the `localized_number` method for the French locale**

```ruby
formatter = Plurimath::NumberFormatter.new(:fr)
formatter.localized_number("1234.56789")
# => "1 234,56789"
```

The locale and precision set in the `NumberFormatter` can be overridden by
passing the `locale` and `precision` options to the `localized_number` method.

**Overriding locale and precision in `localized_number`**

```ruby
formatter = Plurimath::NumberFormatter.new(:en)
formatter.localized_number("1234.56789", locale: :de, precision: 6)
# => "1.234,567890"
```

### Overriding specified `NumberFormatter` options using the `format` key

The `format` option is used to override the specified configuration of the
`NumberFormatter` object.

It expects a Hash in the form of the [format options hash](#localizer_symbols).

```ruby
formatter = Plurimath::NumberFormatter.new(:en)
formatter.localized_number(
  "1234.56789",
  format: {
    decimal: "x",
    # other supported options
  }
)
# => "1,234x56789"
```

**Formatting a number using the `format` key in the `localized_number` method**

```ruby
formatter = Plurimath::NumberFormatter.new(:en)
formatter.localized_number(
  "1234.56789",
  format: {
    decimal: "x",
    group_digits: 2,
    group: "'",
    fraction_group_digits: 3,
    fraction_group: ","
  }
)
# => "12'34x567,89"
```

## Supported locales

Plurimath supports the following locales for number formatting. The locale
values are sourced from the [Unicode CLDR](https://cldr.unicode.org) repository.

The list of locales and their values are given in the file
`lib/plurimath/formatter/supported_locales.rb`.

The locales and their values can be obtained through the following code.

**Getting the supported locales and their default values**

```ruby
Plurimath::Formatter::SupportedLocales::LOCALES[:en]
# => { decimal: ".", group: "," }
```

**Locales supported by Plurimath (delimiters wrapped in double quotes)**

| Locale | Decimal delimiter | Group delimiter |
| --- | --- | --- |
| `sr-Cyrl-ME` | `","` | `"."` |
| `sr-Latn-ME` | `","` | `"."` |
| `zh-Hant` | `"."` | `","` |
| `en-001` | `"."` | `","` |
| `en-150` | `"."` | `","` |
| `pt-PT` | `","` | `" "` |
| `nl-BE` | `","` | `"."` |
| `it-CH` | `"."` | `"’"` |
| `fr-BE` | `","` | `" "` |
| `fr-CA` | `","` | `" "` |
| `fr-CH` | `","` | `" "` |
| `de-AT` | `","` | `" "` |
| `de-CH` | `"."` | `"’"` |
| `en-AU` | `"."` | `","` |
| `en-CA` | `"."` | `","` |
| `en-GB` | `"."` | `","` |
| `en-IE` | `"."` | `","` |
| `en-IN` | `"."` | `","` |
| `en-NZ` | `"."` | `","` |
| `en-SG` | `"."` | `","` |
| `en-US` | `"."` | `","` |
| `en-ZA` | `"."` | `","` |
| `es-419` | `"."` | `","` |
| `es-AR` | `","` | `"."` |
| `es-CO` | `","` | `"."` |
| `es-MX` | `"."` | `","` |
| `es-US` | `"."` | `","` |
| `fil` | `"."` | `","` |
| `af` | `","` | `" "` |
| `ar` | `"٫"` | `"٬"` |
| `az` | `","` | `"."` |
| `be` | `","` | `" "` |
| `bg` | `","` | `" "` |
| `bn` | `"."` | `","` |
| `bo` | `"."` | `","` |
| `bs` | `","` | `"."` |
| `ca` | `","` | `"."` |
| `cs` | `","` | `" "` |
| `cy` | `"."` | `","` |
| `da` | `","` | `"."` |
| `de` | `","` | `"."` |
| `el` | `","` | `"."` |
| `en` | `"."` | `","` |
| `eo` | `","` | `" "` |
| `es` | `","` | `"."` |
| `et` | `","` | `" "` |
| `eu` | `","` | `"."` |
| `fa` | `"٫"` | `"٬"` |
| `fi` | `","` | `" "` |
| `fr` | `","` | `" "` |
| `ga` | `"."` | `","` |
| `gl` | `","` | `"."` |
| `gu` | `"."` | `","` |
| `he` | `"."` | `","` |
| `hi` | `"."` | `","` |
| `hr` | `","` | `"."` |
| `hu` | `","` | `" "` |
| `hy` | `","` | `" "` |
| `id` | `","` | `"."` |
| `is` | `","` | `"."` |
| `it` | `","` | `"."` |
| `ja` | `"."` | `","` |
| `ka` | `","` | `" "` |
| `kk` | `","` | `" "` |
| `km` | `","` | `"."` |
| `kn` | `"."` | `","` |
| `ko` | `"."` | `","` |
| `lo` | `","` | `"."` |
| `lt` | `","` | `" "` |
| `lv` | `","` | `" "` |
| `mk` | `","` | `"."` |
| `mr` | `"."` | `","` |
| `ms` | `"."` | `","` |
| `mt` | `"."` | `","` |
| `my` | `"."` | `","` |
| `nb` | `","` | `" "` |
| `nl` | `","` | `"."` |
| `pl` | `","` | `" "` |
| `pt` | `","` | `"."` |
| `ro` | `","` | `"."` |
| `ru` | `","` | `" "` |
| `sk` | `","` | `" "` |
| `sl` | `","` | `"."` |
| `sq` | `","` | `" "` |
| `sr` | `","` | `"."` |
| `sv` | `","` | `" "` |
| `sw` | `"."` | `","` |
| `ta` | `"."` | `","` |
| `th` | `"."` | `","` |
| `tr` | `","` | `"."` |
| `uk` | `","` | `" "` |
| `ur` | `"."` | `","` |
| `vi` | `","` | `"."` |
| `xh` | `"."` | `" "` |
| `zh` | `"."` | `","` |
| `zu` | `"."` | `","` |

## Conclusion

Plurimath's number formatting feature provides precise control over how numbers
are presented, adhering to regional conventions and enhancing both readability
and precision.

Planning into the future: this feature will soon find its way into the math
representation languages supported in Plurimath, such that formulas generated
will comply with the specified number formatting practices.

For bug reports and feature requests, please report them at the
[Plurimath Issues page](https://github.com/plurimath/plurimath/issues) on GitHub.

Making math look good, one feature at a time!
