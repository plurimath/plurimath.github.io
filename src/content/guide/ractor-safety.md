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

## Architecture: shareable reference data and Context

State lives in exactly one of two places, decided by whether it can be
shared across Ractors:

- **Global read-only content** — symbol and entity tables, the UnicodeMath
  rule index, nary intent names, locale tables — is computed once,
  deep-frozen and read by every Ractor as the same frozen object.
- **Context information** — configuration, per-call options, the Moxml
  document, load flags, lazily filled caches — belongs to a
  `Plurimath::Context` scoped to one Ractor or one call.

Contexts are never shared between Ractors. The only path across a Ractor
boundary is the explicit snapshot (`Plurimath::Context.snapshot`): the main
Ractor's configuration values plus the frozen reference tables computed so
far. Workers seed their own context from it; anything not carried is rebuilt
per Ractor. `Plurimath::Context.with` binds a context for a block, and
`Plurimath.warm_for_ractors!` resolves and freezes the symbol tables on the
main Ractor ahead of time.

## Configuration

Each Ractor has its own `Plurimath::Configuration` inside its default
Context. The main Ractor's settings (locale, `evaluation_max_iterations`,
and a shareable `number_formatter`) are published as a shareable snapshot
and seeded into newly created workers. Changes inside a worker never affect
the main Ractor or other workers.

`Plurimath.with_configuration` binds a scoped Context carrying a copy of the
configuration, so concurrent threads and fibers scope settings independently
while sharing the Ractor's reference tables and XML state.

## State and caches

- Symbol/entity tables, grammar rules and output helpers are frozen constants
  or deep-frozen structures shared across Ractors; warmed symbol tables are
  published as references in the Context snapshot.
- Lazily resolving tables, parser state and the Moxml context/document belong
  to the Ractor's `Context::Runtime` and are never shared.
- `Plurimath.warm_for_ractors!` is a main-Ractor no-op when called from a worker.

## Errors

Parse and render errors raised inside a worker surface on
`Ractor#value`/`#take` as `Ractor::RemoteError` wrapping the original
Plurimath error.

## Related use cases

- [Developers and APIs](/solutions/developers/) — runtime overview and install guides
- [Publishing and standards bodies](/solutions/publishing-standards/) — deterministic output in concurrent pipelines
