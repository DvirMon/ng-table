---
step: 6
type: code
commit: feat
depends_on: [3]
files:
  - libs/table/src/api/features/with-selection/feature.ts
  - libs/table/src/api/features/with-selection/utils.ts
---
# Step 6 — selectable rule, remove enableRowSelection

Decisions: D13, D19, D20, D21, D22

## Do

Add `selectable(p, { when })` via `withSelection({ schema })`. Remove `enableRowSelection`, no deprecation. Select-all and header checkbox ignore hidden rows. A selected row that becomes hidden stays in `selectedIds`. `selectionReadonly` is a consumer custom key, not built in.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
