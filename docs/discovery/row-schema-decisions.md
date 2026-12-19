# Row schema — decisions log

**Date:** 2026-12-16

Discovery behind these decisions (same folder):

- [Signal Forms schema rules](signal-forms-schema-rules.md)
- [Table schema rules: internal coverage](table-schema-rules-internal-coverage.md)
- [Row rule state: DOM reflection](row-rule-state-dom-reflection.md)
- [Row rules: past-decision conflicts](row-rules-past-decision-conflicts.md)

ADRs written from these decisions (`libs/table/docs/adr/`):

- [ADR-0031](../../libs/table/docs/adr/0031-row-rule-state-is-a-signal-per-row.md) — row rule state is a signal per row
- [ADR-0032](../../libs/table/docs/adr/0032-can-expand-is-a-row-rule.md) — "can expand" is a row rule

## Decided (2026-12-16, by the user)

### D1 — Rule state is a signal on each row

The render row exposes each rule as a signal:
`row.readonly()`, `row.hidden()`, and custom keys read as signals.

This knowingly reverses two points of ADR-0022: "rows() never
returns wrapper objects", and no per-row closures or signals
(its D1 and D2). A new ADR must supersede those two points, for
rule state only. The rest of ADR-0022 stands.

Cost to manage: one graph node per row per key (rows × keys).

### D2 — Rules are written in a `withRowSchema` feature

Authoring follows the store's feature style:

```ts
withRowSchema((path) => {
  // hidden(...), readonly(...), metadata(...)
});
```

The schema function is modelled on the Signal Forms schema
function. It holds the rule functions: `hidden`, `readonly` and
`metadata`.

### D3 — Custom keys follow the Signal Forms pattern

Create the key once, at module level, then declare it inside
`withRowSchema`:

```ts
const BADGE = createRowMetaKey<string>();

withRowSchema((path) => {
  metadata(path, BADGE, (ctx) => ctx.value().tier);
});
```

This replaces the earlier sketch, which used `rows(p => …)` and a
`disabled(…)` rule. `readonly` replaces `disabled`: it means
"the consumer does not want this row edited", not a
validation-driven disabled state.

### D4 — A custom key is read through the key (2026-12-16)

A custom key is read through the key, as in Signal Forms:
`row.meta(BADGE)()`. Keys need no name, cannot clash with
built-in row fields, and the row type stays non-generic over
keys.

### D5 — The path points at the whole row only (2026-12-16)

`p` points at the whole row only, with no child field paths.
Per-cell readonly stays with Signal Forms: row-editing decision
O10 holds, and that conflict stays soft. Cost is rows × keys.

Build the `RowPath` type so field paths can be added later
without a breaking change.

### D6 — `hidden` only marks the row (2026-12-16)

`hidden` only marks the row. The row stays in `rows()`;
`row.hidden()` is true and the row directive writes
`data-hidden`. The consumer skips the row with `@if` or CSS.
This matches Signal Forms.

No conflict with filtering's successor decision: there is no
predicate without a criterion.

Accepted cost: hidden rows still count toward pages, row counts,
`aria-rowindex`, select-all and virtual-scroll size.

Docs must keep this apart from ADR-0017's "hidden". Collapsed
child rows are removed from `rows()`; `hidden` rows are only
marked.

### D7 — No built-in `readonly` (2026-12-16)

There is no built-in `readonly`. Readonly for editing comes from
Signal Forms, in the consumer's form schema.

Any other "locked"-style flag is a custom key: drag reorder, row
actions, bulk actions, inline switches, paste, styling. Example:

```ts
const LOCKED = createRowMetaKey<boolean>(or());
// read as row.meta(LOCKED)()
```

This removes the soft conflicts with row-editing decision O10
and selection decision D58. It supersedes the `readonly` part of
D1 and D3.

### D8 — `hidden` stays built-in (2026-12-16)

`hidden` stays built-in, because the library itself reads it.
Which features read it is the next open question. A built-in key
that nothing in the library reads would just be a named custom
key.

### D9 — Four places in the library read `hidden` (2026-12-16)

The library reads `hidden` in four places:

- Keyboard navigation skips hidden rows.
- Select-all and the header checkbox state ignore hidden rows.
- `expand()` with no ids skips hidden rows.
- `aria-rowcount` leaves hidden rows out. `aria-rowindex` may
  have gaps, which ARIA allows.

Paging and row counts still include hidden rows (D6).

Consequence: `hidden` must be an engine-level slot that
selection, expansion, keyboard and the core directives can read.
It defaults to false when `withRowSchema` is not used.

Edge case for the spec: a row that is selected and then becomes
hidden. Does it stay selected or not?

### D10 — A custom key opts in to a `data-*` attribute (2026-12-16)

A custom key becomes a `data-*` attribute by opting in when the
key is created:

```ts
createRowMetaKey<string>({ attr: 'badge' });
createRowMetaKey<boolean>(or(), { attr: 'locked' });
```

The row directive writes it per ADR-0026, never as a class:

- `true`: the attribute is present.
- `false`, `undefined` or `null`: the attribute is absent.
- A string or number: written as the attribute's value.

The type allows `attr` only when the value is a string, number or
boolean. Each key has one attribute name.

For the spec:

- Refuse an `attr` name that clashes with a library attribute
  (`data-row-kind`, `data-depth`, `data-hidden`).
- Decide whether two keys may share an attribute name.

Custom keys never write `aria-*`. Directives own accessibility
(ADR-0029).

### D11 — One mechanism, one syntax (2026-12-18)

Every configurable per-row rule is written in the schema-rule
language inside `withRowSchema`, by default.

A rule stays outside the schema only when putting it there:

- conflicts with the logic, or
- adds real complexity, maintenance or performance cost, or
- is not logical as a rule.

The reason must be written down.

### D12 — "Can expand" is a built-in schema rule (2026-12-18)

"Can expand" is a built-in schema rule: `expandable(p, { when })`.
Expansion reads it:

- The chevron shows only on expandable rows.
- `expand()` with no ids skips rows that cannot expand. This is
  on top of D9's skip for hidden rows.

Needs a new ADR that reopens the expansion decision that ruled
out a per-row check for the panel (OQ-exp-4).

A "starts open" rule is rejected, under D11's logic exception. A
rule and the user's toggle would both write the open state (the
two-writer problem). The default open state stays with
`initial`, read once.

### D13 — Feature rule state stays in its feature (2026-12-18)

Rule state that belongs to a feature stays in that feature. "Can
be selected" is owned by selection. "Can expand" is owned by
expansion and tree, not by a generic row schema.

Only their syntax should be schema-style:
`selectable(p, { when })` and `expandable(p, { when })`.

This refines D12: the state behind `expandable()` is owned by the
expansion and tree features.

Still open: where the consumer writes these rules.

### D14 — One shared on/off rule for every feature behavior (2026-12-18)

> **Superseded by D15 (2026-12-18).** Kept for the record.

There is one rule function, with one syntax and one calculation.
It replaces `enableRowSelection` and `isExpandable`, and also the
separate `selectable()` / `expandable()` rules.

Each feature gives the rule its meaning:

- In selection's schema, it decides "can be selected".
- In expansion's or tree's schema, it decides "can expand".

The feature turns the rule into its own per-row boolean.

Consequence: the rule is declared in a schema function passed to
each feature, e.g. `withSelection({ rows: p => …(p, { when }) })`.
This settles the "where" half of open question 1 as option B. The
rule state stays owned by the feature (D13).

Supersedes the `expandable(p, …)` naming in D12.

### D15 — Named rules, all in the one `withRowSchema` (2026-12-18)

> **Partly superseded by D19 (2026-12-18).** The naming and the
> "positive means only when / AND" parts stay. The "all in one
> `withRowSchema`" and dev-mode-error parts go: feature rules are
> written in each feature's own `schema`.

All row rules are named, and all are written in the one
`withRowSchema`:

```ts
withRowSchema<Order>((p) => {
  hidden(p, { when });
  selectable(p, { when });
  expandable(p, { when });
});
```

Each feature exports its own rule function. The function writes
that feature's own key: a thin wrapper over `metadata()`, like
Signal Forms `required()` over `REQUIRED`. The key and its state
stay owned by the feature, so D13 holds.

Positive names mean "only when":

- Several rules must all allow the row (AND). This equals several
  `disabled` rules combined with OR.
- With no rule, every row is allowed.

Chosen for:

- All row behavior is visible in one place.
- One unambiguous name per behavior: readable, searchable, and
  easy for AI tools.
- Shared conditions are written once.
- Same shape as Signal Forms and the column schema.

Accepted cost:

- A rule can be written without its feature installed, so a
  dev-mode error is required.
- More exported functions.

The store and engine wiring is the same either way: one rule
slot, kept by row id.

Supersedes D14 (one shared `disabled` per feature) and the
polarity question.

### D16 — The row rule keeps the name `hidden()` (2026-12-18)

The row rule keeps the name `hidden()`, as in Signal Forms. It is
not renamed to `visible()`.

Whether column `visible()` is renamed to `hidden()` is not
settled. The user said "keep the hidden syntax" without choosing
between two readings:

- Keep column `visible()`: no break.
- Rename columns to `hidden()`: breaks `ColumnDef.visible`,
  `stateOf` and `setColumnVisible`.

### D17 — A readonly selection checkbox is a selection rule (2026-12-18)

> **Superseded by D20 (2026-12-19).** Kept for the record.
> `selectionReadonly` is not a built-in rule. It is a custom key.

A readonly selection checkbox is a second rule that selection
owns: `selectionReadonly(p, { when })`. It is written in
`withRowSchema`, following the D15 pattern. (Per D19 it now
lives in `withSelection({ schema })`, not `withRowSchema`.)

The checkbox can be focused and shows its state, but can't be
toggled. It is styled apart from disabled.

The selection checkbox directive enforces it:

- It blocks the toggle itself. The native `readonly` attribute
  does nothing on a checkbox.
- It writes `aria-readonly`, which ARIA 1.2 allows on a checkbox
  (not re-checked).
- It writes `data-readonly`.

A custom key was rejected:

- The library never reads it.
- It can't write `aria-*` (ADR-0029).
- It brings back "two copies of one fact".

### D18 — Column `visible()` is renamed to `hidden()` (2026-12-18)

Column `visible()` is renamed to `hidden()`. Rows, columns and
Signal Forms then use one word, which fits D11.

Behavior is unchanged: `visible` combined with AND equals
`hidden` combined with OR.

- `ColumnDef.visible` becomes `ColumnDef.hidden`.
- `setColumnVisible` becomes `setColumnHidden`.
- `stateOf` changes to match.

~~The old names stay as deprecated aliases for one release, then
are removed.~~ Superseded by D23: no aliases. The rename itself
stands. Stories and docs need updating.

### D19 — Named feature rules go in each feature's own `schema` (2026-12-18)

The user chose option B. ADR-0027 had already rejected "one
`TableConfig.schema` every declarator records into": a feature's
rules must sit with the feature. D15 (all named rules in one
`withRowSchema`) ran into that, and the earlier conflict check
missed it.

```ts
withSelection({
  schema: (p) => {
    selectable(p, { when });
  },
}),
withExpansion({ schema: (p) => expandable(p, { when }) }),
withRowSchema<Order>((p) => {
  hidden(p, { when });
  metadata(p, BADGE, …);
}),
```

- `selectable` is written in `withSelection({ schema })`. (A
  readonly selection checkbox is not a built-in rule: see D20.)
- `expandable` is written in `withExpansion({ schema })`, and in
  `withTree`'s schema.
- `withRowSchema` keeps only `hidden` and custom `metadata` keys.
- No dev-mode error is needed: a feature rule cannot be written
  without its feature.

D15's naming and "positive means only when / AND" parts stay.
ADR-0027 needs an amendment for row-keyed paths (its Rule 1 and
Rule 3); it is written. ADR-0018 (`when`) and ADR-0025 (bare
names) already fit.

### D20 — `selectionReadonly` is a custom key, not a built-in rule (2026-12-19)

The user reversed D17. There is no built-in `selectionReadonly`
rule. A readonly selection checkbox is a custom key that the
consumer makes with `createRowMetaKey` and reads in their own code
or directive. It is the same as the "locked" example in D7.

- The library never reads it, so it stays a named custom key
  (D8).
- It cannot write `aria-*` (ADR-0029). The consumer owns that.
- The named feature rules are now `selectable` and `expandable`.
  `hidden` stays built-in in `withRowSchema`.
- The D17 reasons for a built-in rule stay on record above.

### D21 — A selected row that becomes hidden stays selected (2026-12-19)

The user chose: it stays selected. `hidden` only marks the row
(D6), and selection is the user's data, so a rule must not clear
it.

- `selectedIds` still holds the row.
- Select-all and the header checkbox still ignore hidden rows
  (D9).

This answers the edge case left open at the end of D9.

### D22 — Clean break: `enableRowSelection` and `isExpandable` are removed (2026-12-19)

The user chose a clean break. `enableRowSelection` and tree's
`isExpandable` are removed, with no deprecation period. They are
replaced by the named rules `selectable` and `expandable`.

The column rename in D18 follows the same rule: no aliases (D23).

### D23 — The `visible()` to `hidden()` rename ships in this work, with no aliases (2026-12-19)

Nothing is released yet, so nothing breaks. The rename in D18
is done in this work, in one go: `ColumnDef.hidden`,
`setColumnHidden` and `stateOf`. The old names are removed, with
no deprecated aliases and no later removal release.

This supersedes the "deprecated aliases for one release" part of
D18. The rename itself stands.

## For the spec

- Verify that a feature rule's path type is only exposed inside
  that feature's `schema` callback (D19).
- ADR-0032 ("can expand" is a row rule) and the ADR-0027
  amendment for row-keyed paths are written.
- Gone: "can code change a readonly selection row". D20 makes
  readonly a custom key, so the library has no rule to answer it.
- Stories, docs and `docs/1-state/columns.md` need updating in
  the same work as the rename (D23).

## Open

None — all questions decided 2026-12-18.
