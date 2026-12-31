---
title: Command line
description: Convert formulas from a shell with the Ruby gem and TypeScript CLIs.
order: 7
---

Both the Ruby gem and the TypeScript package install a `plurimath` command.
They share the `convert` action, but their option names differ. Pick the one
from the implementation you have installed.

## Ruby gem CLI

```sh
plurimath convert [options]
```

| Option | Description |
| --- | --- |
| `-i`, `--input <INPUT>` | The input math equation, in double quotes |
| `-f`, `--input-format <FORMAT>` | Input format; defaults to `asciimath` |
| `-p`, `--file-path <FILE_PATH>` | Read the input from a file instead |
| `-t`, `--output-format <FORMAT>` | Output format; defaults to `mathml` |
| `-m`, `--math-rendering` | Print the converted equation as a math display tree |
| `-d`, `--display-style` | Set `DisplayStyle` for MathML and OMML output |
| `-s`, `--split-on-linebreak` | Split MathML and OMML output into multiple equations |
| `--openmath-version <2\|3>` | OpenMath version for `openmath` and `content_mathml`; defaults to `2` |

Examples:

```sh
plurimath convert -i "sqrt(x^2 + y^2)" -f asciimath -t mathml
plurimath convert -i "x^2 + y^2" -f asciimath -t mathml -d true
plurimath convert -p formula.txt -f asciimath -t unicodemath
plurimath help convert
```

With the optional [`lasem`](https://github.com/plurimath/lasem-ruby) backend
installed, `plurimath render` rasterizes or vectorizes a formula to `svg`,
`png`, `pdf`, or `ps`:

```sh
plurimath render -i "sqrt(x^2 + y^2)" -f asciimath -o formula.png
plurimath render -p formula.tex -f latex -r svg > formula.svg
```

## TypeScript CLI

The `@plurimath/plurimath` package installs a `plurimath` command whose `convert`
takes `--from` and `--to`:

```sh
plurimath convert --from asciimath --to latex formula.txt
printf 'frac(1)(2)' | plurimath convert --from asciimath --to mathml
plurimath convert --from mathml --to latex formula.mml
plurimath convert --from omml --to asciimath formula.omml
```

`--from` and `--to` accept `asciimath`, `latex`, `mathml`, `html`,
`unicodemath`, and `omml`; `--from` also accepts `unitsml` (UnitsML is input-only,
so it is not a `--to` value). Input comes from the file argument, or from standard
input when there is none. The command strips one trailing newline, so
`echo 'x^2' | plurimath convert --from unicodemath --to latex` prints `x^{2}`.

Render options:

- `--display-style <true|false>` sets the display style of `mathml` and `omml`
  output (defaults to `true`).
- `--split-on-linebreak` splits `mathml` and `omml` output at each line break.
- `--intent` adds intent attributes to `mathml` output.
- `--math-rendering` prints the formula's display tree for the `--to` format
  instead of converting.

Exit codes are `0` for success, `2` for a usage error, and `1` for anything
else such as an unreadable file or a parse error.

## Next steps

- [API usage](/usage/) — the Ruby and JavaScript libraries
- [Conversion matrix](/guide/conversions/) — what can convert to what

## Related use cases

- [Developers and APIs](/solutions/developers/) — runtimes and install guides
- [AI and LLM pipelines](/solutions/ai-pipelines/) — host-side deterministic conversion
