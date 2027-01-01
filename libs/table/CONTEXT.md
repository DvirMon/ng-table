---
title: Table
summary: 'Standalone `ng-signal-table` headless table primitive, extracted from Design System (ADR-0009).'
depends-on: []
---

# Table — context

Glossary and cross-domain vocabulary for `ng-signal-table`.

Extracted from the acme monorepo's `libs/shared/design-system` — see
[ADR-0009](docs/adr/0009-table-standalone-package.md) for
the extraction record, and this lib's own `docs/adr/0001`–`0005` for the table's own
architectural decisions (sorting default, store factory, in-house store engine, source layout,
generic host).

## Glossary

**Accessor** — the single value source for a column. Every consumer that needs a
column's value for a row reads it here: the rendered cell, sorting, grouping and
filtering alike. There is no second value path, which is what makes a group
header and the column beneath it unable to disagree.

**Carrier column** — a column declared for its value alone and never rendered
(`hidden: true`). How a table groups, sorts or filters by something it does not
display. It is an ordinary column in every other respect.

**Row rule** — a per-row fact computed from the row's data and read on the render row as a
signal: `row.hidden()`, `row.meta(KEY)()`. Declared in a schema function (`withRowSchema`, or a
feature's own `schema` for its named rule). The result is _rule state_.

**Hidden row** — a row a `hidden` rule marks. It stays in `rows()`; the consumer skips it in the
template. Not the same as a row removed from `rows()` under a collapsed parent.

**Context row** — a row shown only because one of its descendants matched the
filter. It gives the match its place in the tree; it did not match itself.

**Detail panel** — consumer-written markup that shows one row's detail beneath it, opened and closed per row. It is not a row of the table: the table holds only which panels are open. Distinct from tree expansion, which reveals child rows.
_Avoid_: expanded row, master/detail row, expandable row.

**Display column** — a column object standing in for a rendered thing with no
value: a selection checkbox, a row-actions cell, an expand toggle. **This
library has none.** It is headless, so those are markup the consumer writes;
the concept exists here only to name what a carrier column is not.

**Focused position** — the one row and column a keyboard user is on, held by
the table as data (a row id and a column id), not as an element on screen. It
outlives the row scrolling out of view, being re-sorted or being hidden, and is
the single Tab stop's target. Readable from outside the table. Held as a
`FocusTarget`: a header column, a body row and column (or the row alone), or
a row's detail panel. The engine keeps it valid when rows or columns change.
_Avoid_: active cell, cursor, selection.

**Single-widget cell** — a body cell holding exactly one counted widget that
needs no keys of its own: a button, a link, a checkbox or a radio. The widget,
not the cell, holds the table's Tab stop while the cell is the focused position.
_Avoid_: interactive cell.

**Composite cell** — a body cell holding several widgets, a text-like or
`contenteditable` widget, or a nested grid. The cell is the Tab stop; `Enter` or
`F2` enters it so its widgets take keys, and `Esc` or `F2` leaves it.
_Avoid_: edit mode.

**Schema entry** — the one place a feature's per-column rules are declared.
Every feature that has per-column configuration owns exactly one, and they all
share the same path vocabulary and the same plumbing. There is no second
spelling: a feature does not also accept a keyed record of the same settings.
`createColumns`'s schema argument (`createColumns(data, build, schema)`) is
the column surface's own entry, not a shared dumping ground — it carries no
other feature's config.

**Resolver** — a method a rule callback uses to reach something it was not
handed. Every resolver names a path; what differs is the **register** it reads
that path in. _What does the data say?_ is one register, _what did the user ask
for?_ another, _how is this column configured?_ a third. A path resolves to a
different kind of thing in each, so each register has its own resolver rather
than one name doing three jobs.

The register also decides the shape. Two of them hold exactly one value per
column, so naming the path is enough. The data register holds one value per
row — a column being a cross-section of every row rather than one of them — so
a resolver reading it must also name the subject.

## Third-party feature

A `with-*()` feature written by the consumer's own teams while using `ng-signal-table` (e.g. a
design-system team and an app team in one company). Not an outside publisher shipping packages
into the library. Frame extensibility scenarios as in-house: whoever hits a composition error
can edit both features, so strict construction throws are acceptable.

## Selector prefix: `ng`

All directives use the `ng` prefix (`ngTable`, `ngTableRow`, `ngTableCell`,
`ngTableHeaderCell`). The library does not depend on ng-primitives — this package's only runtime
dependencies are `@angular/core` and `rxjs`, plus `@angular/forms` for `ng-signal-table/forms` (verified: no `ng-primitives`, `@angular/cdk`, or
state-management imports anywhere in `src/`). The prefix changed when the package became
`ng-signal-table`: the earlier one is the ng-primitives prefix. Do not harmonize it
with the acme design-system's `acme` prefix.

## Related

- [ADR-0001](docs/adr/0001-sorting-single-column-default.md) — sorting default
- [ADR-0002](docs/adr/0002-table-store-instance-factory.md) — store instance factory
- [ADR-0003](docs/adr/0003-in-house-table-store-engine.md) — in-house store engine, zero deps
- [ADR-0004](docs/adr/0004-table-source-layout.md) — source layout by lifecycle phase
- [ADR-0005](docs/adr/0005-generic-table-host.md) — generic table host (native `<table>`/`<div>`)
