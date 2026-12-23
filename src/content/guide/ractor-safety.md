---
title: Ractor and thread safety
description: Using Plurimath safely from Ruby Ractors and concurrent threads.
order: 9
---

Plurimath parses and renders formulas inside non-main Ractors on Ruby 3.2+,
with the following contract.

## Ruby version requirements

Ruby 3.4+ allows `require` and autoload from non-main Ractors. On Ruby 3.2 and
3.3, preload the parser and model stack on the main Ractor before spawning
workers with `Plurimath.warm_for_ractors!`:

```ruby
require "plurimath"

Plurimath.warm_for_ractors!
worker = Ractor.new('<math xmlns="http://www.w3.org/1998/Math/MathML"><mi>x</mi></math>') do |xml|
  Plurimath::Math.parse(xml, :mathml).to_latex
end
puts worker.value
```

Workers on Ruby 3.2/3.3 reuse the main-loaded constants and skip worker-side
`require` calls. On Ruby 3.4+ workers can load dependencies themselves.

## Configuration

Each Ractor has its own `Plurimath::Configuration`. The main Ractor's settings
(locale, `evaluation_max_iterations`, and a shareable `number_formatter`) are
published as a shareable snapshot and seeded into newly created workers.
Changes inside a worker never affect the main Ractor or other workers.

`Plurimath.with_configuration` uses a thread-local override rather than
replacing the process-wide configuration, so concurrent threads can scope
settings independently.

## State and caches

- Symbol/entity tables, grammar rules and output helpers are frozen constants
  or deep-frozen structures shared across Ractors.
- Lazy per-Ractor caches (artifact caches, parser state, validation schemas,
  mml/lutaml model caches) are stored per Ractor or per thread and do not
  share mutable objects.
- `Plurimath.warm_for_ractors!` is a main-Ractor no-op when called from a worker.

## Errors

Parse and render errors raised inside a worker surface on
`Ractor#value`/`#take` as `Ractor::RemoteError` wrapping the original
Plurimath error.
