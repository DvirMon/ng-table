---
step: 3
type: code
commit: feat
depends_on: [2]
files:
  - libs/table/src/schema/ (row-keyed path)
  - libs/table/src/api/features/with-row-schema.ts (new)
  - libs/table/src/api/create-table-feature.ts
---
# Step 3 — Feature schema plumbing, withRowSchema, hidden rule

Decisions: D2, D5, D19; ADR-0027 amendment

## Do

Add row-keyed `RowPath` (whole row only). Add the `schema` option plumbing for features. Add `withRowSchema` with `hidden(p, { when })` and `metadata`. Path type only exposed inside a feature's `schema` callback.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
