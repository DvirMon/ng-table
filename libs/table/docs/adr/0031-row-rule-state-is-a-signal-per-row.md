# ADR-0031 — Row rule state is a signal per row

**Status:** accepted
**Date:** 2026-12-18
**Related:** ADR-0022 (partly superseded: D1/D2, rule state only), ADR-0026 (`data-*`
contract), ADR-0029 (directives own a11y), ADR-0020 §137 (commutative reducers), ADR-0028
(accumulating-slot precedent), decisions log `docs/discovery/row-schema-decisions.md`
(D1, D4, D6, D9, D10)

Per-row rule state (built-in `hidden`, feature-owned rule keys, consumer custom keys) is read
on `RenderRow` as signals: `row.hidden()`, `row.meta(KEY)()`. This supersedes ADR-0022 D1/D2
("`rows()` never returns wrapper objects"; no per-row closures or signals) for rule state only;
cell values and the rest of ADR-0022 stand. The user wants Signal Forms-style computed per-row
state that templates and directives read reactively.

- A rule-state node is created lazily on first read and kept by `RowId` (reusing the engine's
  id index), so it survives `renderRows` rebuilding row objects on every pass. It is released
  when the row leaves the data. Only rows that are read pay; without keeping by id, every pass
  would recreate signals and re-run every rule.
- A custom key is read through the key, `row.meta(KEY)()`, as in Signal Forms. Keys need no
  name, cannot clash with built-in fields, and the row type stays non-generic over keys.
- Each key carries its merge policy (reducer). Reducers must be commutative (or, and, min,
  max, list), per ADR-0020 §137. Several writers per key are allowed.
- A key may opt in to a `data-*` attribute at creation:
  `createRowMetaKey<string>({ attr: 'badge' })`. The row directive writes it per ADR-0026:
  presence for true, absent for false/undefined/null, value for string/number, never classes.
  The type allows `attr` only for string/number/boolean values. Custom keys never write
  `aria-*` (ADR-0029). An attr name clashing with a library attribute (`data-row-kind`,
  `data-depth`, `data-hidden`) is refused.
- `hidden` is an engine-level slot defaulting to false. It only marks rows; they stay in
  `rows()`.

## Alternatives considered

- Plain values stamped eagerly in `renderRows` plus a free reader `readRowMeta(row, KEY)`
  (ADR-0022-compatible). Rejected: the consumer wants signals on the row as the reading
  surface, matching Signal Forms field state.
- Named property per key (`row.badge()`). Rejected: needs a key name, risks clashes with
  built-in fields, makes the row type generic over keys.
- Signals recreated per `renderRows` pass. Rejected: identity churn, every rule re-runs.

## Consequences

- Cost: one graph node per row per key that is read (rows x keys is the upper bound).
- Owed: ADR-0022 needs a header note pointing here for D1/D2 (rule state only).
- `RenderNode`'s `Omit` list gains the new engine-stamped fields; a new rule slot joins
  `PIPELINE_BEHAVIOR_KEYS`.
- Open for the spec: release timing for nodes of removed rows; two keys requesting the same
  attr name.
