---
step: 7
type: code
commit: feat
depends_on: [3]
files:
  - libs/table/src/api/features/with-expansion.ts
  - libs/table/src/api/features/with-tree/
  - libs/table/src/directives/ngp-table-tree-row.directive.ts
---
# Step 7 — expandable rule, remove isExpandable

Decisions: D12, D13, D19, D22; ADR-0032

## Do

Add `expandable(p, { when })` in `withExpansion({ schema })` and `withTree` schema. Remove `isExpandable` and its guard in `nest.ts`. Chevron only on expandable rows. `expand()` with no ids skips hidden and non-expandable rows.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
