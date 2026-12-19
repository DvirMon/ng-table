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

## Watch out

Column `hidden()` (step 1) and row `hidden()` share a name, and so do column and row `metadata`: decide overload vs separate names before the stub. Decide `withRowSchema<Order>` explicit generic vs `RowOf<In>` inference. `RowPath` must be whole-row only and exposed only inside a feature's `schema` callback. `withRowSchema` must tolerate several instances in one table. Rule state must survive `createTableFeature`'s derive merge.

## Out of scope

Selection and expansion rules (steps 6, 7). Directive attrs (step 4). Child field paths.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
