# ADR-0032 — Can expand is a row rule

**Status:** accepted
**Date:** 2026-12-18
**Related:** ADR-0031 (rule state is a signal per row), ADR-0027
(schema surface), ADR-0018 (`when` for data predicates), ADR-0025
(bare-named rules), ADR-0012 (expansion split into panel and tree),
ADR-0022 (partly superseded by ADR-0031), decisions log
`docs/discovery/row-schema-decisions.md` (D11, D12, D13, D15, D19),
tracking issue #297

"Can this row expand" is a built-in named row rule:
`expandable(p, { when })`. It is declared in `withExpansion`'s own
schema:

```ts
withExpansion({ schema: (p) => expandable(p, { when: ({ value }) => value().hasDetail }) })
```

The state behind the rule is owned by the expansion feature (and
tree), not by a generic row schema. Expansion reads it in two places:
the chevron shows only on expandable rows, and `expand()` with no ids
skips rows that cannot expand (on top of the skip for hidden rows).
Row state is read as `row.expandable()`, a signal per row (ADR-0031).

Rules: a positive name, read as "only when". Several rules must all
allow (AND). No rule means every row is allowed.

## Alternatives considered

- Keep OQ-exp-4 (consumer-owned, no library gate). Rejected: bare
  `expand()` and the chevron need to know eligibility; consumer-side
  filtering repeats the rule at every call site.
- "Starts open" rule to set the initial open state. Rejected: a rule
  and the user's toggle would both write the open state (two writers).
  The default open state stays with `initial`, read once.
- One shared `withRowSchema` holding every rule (D15). Rejected by
  ADR-0027: no single schema that every feature records into.
- Generic row schema that owns the rule state. Rejected by D13.

## Consequences

- Each feature declares its rules in its own `schema` (D19, option B,
  decided 2026-12-18). `withRowSchema` keeps only `hidden` and custom
  `metadata` keys.
- Selection's `enableRowSelection` migrates to `selectable(p, { when })`
  in `withSelection`'s schema. A readonly checkbox is a consumer custom
  key, not a built-in rule (D20).
- Tree's `isExpandable` migrates to `expandable(p, { when })` in
  `withTree`'s schema.
- Both migrations are a clean break (D22): the old options are
  removed, with no deprecation period.
- A rule cannot be written without its feature, so no dev-mode error
  is needed. To verify at implementation: types expose the rule path
  only inside the feature's schema callback.
- Reopens OQ-exp-4 in `libs/table/docs/0-product/expansion.md`
  (lines 475-478, resolved 2026-09-30 as "consumer-owned, no library
  gate"). That text carries a note pointing here.
- Owed: the expansion spec and features doc and the tree doc need
  notes for the new rule. `docs/1-state/features/selection.md`
  (D58, D61) already has its note.
