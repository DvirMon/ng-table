---
title: State Layer Reference — withRowSchema() and row rules
type: architecture
version: 1.0
date: 2026-12-19
capability: row-schema
spec: drilled
code: shipped
audience: developers
parent: ../architecture.md
---

# withRowSchema() and row rules

## Executive Summary

A **row rule** computes a per-row fact from the row's data: "is this row hidden", "can it be
selected", "can it expand", or any fact a consumer defines. The result is **rule state**, read on
each `RenderRow` as a signal. Rules are declared in a schema function (Signal Forms style) and
merged per key. Decisions: [`decisions/row-schema.md`](../../decisions/row-schema.md).
Rationale: [ADR-0031](../../adr/0031-row-rule-state-is-a-signal-per-row.md) (rule state),
[ADR-0032](../../adr/0032-can-expand-is-a-row-rule.md) (can-expand rule).

Two places declare rules:

| Where                                   | Rules it holds                          |
| --------------------------------------- | --------------------------------------- |
| `withRowSchema(schema)`                 | built-in `hidden`; custom `metadata`    |
| a feature's own `schema` option         | that feature's named rule (see below)   |

A feature's rule stays with the feature: `selectable` in `withSelection({ schema })`,
`expandable` in `withExpansion({ schema })` and `withTree({ schema })`. The rule function is
only reachable inside that feature's schema callback.

## Declaring rules

```ts
const BADGE = createRowMetaKey<string>({ attr: 'badge' }); // once, at module level

createTable(
  data,
  { trackBy: 'id', columns },
  withRowSchema((p) => {
    hidden(p, { when: ({ value }) => value().status === 'archived' });
    metadata(p, BADGE, ({ value }) => value().tier);
  }),
  withSelection({ schema: (p) => selectable(p, { when: ({ value }) => !value().locked }) }),
);
```

- `p` is the **whole-row path** (`RowPath<TRow>`). It has no child field paths; per-cell rules
  stay with Signal Forms.
- The row type comes from the table (`RowOf<In>`); never written at the call site.
- `when` / the metadata logic receives `{ value: () => TRow }` and runs reactively.
- Several `withRowSchema()` features may share one table; rules for one key merge through the
  key's reducer.
- The schema callback runs once, synchronously. A path handle kept past the call throws on use.
- `hidden` and `metadata` are the same exported functions the column schema uses; the argument
  (a row path or a column handle) picks the branch.

## Reading rule state

```ts
row.hidden(); // Signal<boolean> — false when no rule writes it
row.meta(BADGE)(); // Signal<string | undefined>
table.rowStateOf(id); // { hidden, meta } for any data row id, including rows renderRows left out
```

- `row.hidden` and `row.meta` are required fields of `RenderRow`. They are stamped on every row;
  a synthesized group row reads the defaults and skips rules.
- A custom key is read **through the key**, never by name: keys need no name, cannot clash with
  built-in fields, and keep the row type non-generic.
- An unwritten key reads its reducer's `empty` value, or `undefined`.
- `rowStateOf(id)` is a core store member. Features read rule state through it, so a collapsed
  (not rendered) row still answers.
- State is kept **by `RowId`** (the engine's id index), created on the first read, and released
  when the row leaves the data. `renderRows` rebuilding row objects does not recreate signals or
  re-run rules. Cost: one graph node per row per key that is read.

## Keys and reducers

```ts
createRowMetaKey<T>(opts?: { attr?: string }): RowMetaKey<T>;
createRowMetaKey<T>(reducer: RowMetaReducer<T>, opts?: { attr?: string }): RowMetaKey<T>;
```

| Reducer  | Merges writers by | Unwritten reads |
| -------- | ----------------- | --------------- |
| `or()`   | any true          | `false`         |
| `and()`  | all true          | `undefined`     |
| `min()`  | smallest          | `undefined`     |
| `max()`  | largest           | `undefined`     |
| `list()` | one concatenation | `[]`            |

- A reducer must be commutative, so feature order never changes the result (ADR-0020).
- A key **without** a reducer takes one writer; a second writer throws at table construction.
- `hidden` is a built-in key with `or()`: hidden if any rule says so.
- A key object is its identity. Create it once, at module level, and share it.

### `attr`: a `data-*` attribute

`createRowMetaKey<string>({ attr: 'badge' })` makes the row directive write `data-badge`:

- `true` → attribute present; `false`, `undefined`, `null` → absent; string or number → the value.
  Never a class (ADR-0026).
- `attr` is allowed only for string, number or boolean values (type-checked).
- `attr` is the bare suffix. A `data-` prefix is refused. So is a name the library writes
  (`row-kind`, `depth`, `hidden`, `context-row`, `expanded`, `expandable`, `disabled`,
  `row-move`), and two keys sharing one `attr` on one table (throws at table construction).
- Custom keys never write `aria-*`; directives own accessibility (ADR-0029).

## `hidden` — mark, never remove

`hidden(p, { when })` marks a row. The row **stays in `rows()` and `renderRows()`**;
`row.hidden()` is true and the row directive writes `data-hidden`. The consumer skips it with
`@if (!row.hidden())` or CSS.

This is not ADR-0017's "hidden". A child under a collapsed parent is **removed** from
`rows()`; a `hidden` row is only **marked**.

The library reads `hidden` in four places:

| Reader              | Effect                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| Keyboard navigation | skips hidden rows (arrows, `Home`/`End`, paging); `←` on a child of a hidden parent stays on the child       |
| Selection           | `selectAllIds(table)` and the header checkbox ignore hidden rows; `includeHidden: true` includes them        |
| `expand()` (no ids) | skips hidden rows (panel and tree); `includeHidden` does not bring them back                                  |
| `aria-rowcount`     | `totalRowCount` minus hidden rows in `rows()`; a feature-overridden `totalRowCount` is left as is           |

Accepted cost: hidden rows still count toward pages, row counts, `aria-rowindex` (which may
gap, which ARIA allows) and virtual-scroll size. A row that is selected and then becomes hidden
**stays selected**: selection is the user's data and a rule never clears it.

## Feature rules

Named, positive rules ("only when"). Several rules for one row must all allow it (AND). No rule
allows every row.

| Rule                         | Declared in                                | Read by                                                       |
| ---------------------------- | ------------------------------------------ | ------------------------------------------------------------- |
| `selectable(p, { when })`    | `withSelection({ schema })`                | write gate, `isSelectable(id)` — [selection.md](selection.md) |
| `expandable(p, { when })`    | `withExpansion({ schema })`                | bare `expand()` — [expansion.md](expansion.md)                |
| `expandable(p, { when })`    | `withTree({ schema })`                     | tree toggle and `state()` — [tree.md](tree.md)                |

The panel and the tree each hold their own key; a panel rule never limits the tree, and the
reverse. A readonly selection checkbox or any "locked" flag is **not** a built-in rule: make a
custom key and read it in your own template.

## Errors

- **Construction:** a second writer on a one-writer key, two keys on one `attr`, an invalid
  `attr`. Throw.
- **Runtime:** a throwing rule degrades to the key's default and reports once per rule, until a
  later evaluation of that rule succeeds (ADR-0014).

## Not shipped

- Field paths under `p` (per-cell rules). `RowPath` is shaped so they can be added later.
- A built-in `readonly`. Editing readonly comes from Signal Forms, in the consumer's form schema.
- A "starts open" rule for expansion: a rule and the user's toggle would both write the open
  state. The default open state stays with `initial`.
