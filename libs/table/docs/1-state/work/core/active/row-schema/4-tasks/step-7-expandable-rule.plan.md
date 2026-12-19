---
step: 7
type: code
commit: feat
depends_on: [3]
files:
  - libs/table/src/api/features/with-expansion.ts
  - libs/table/src/api/features/with-tree/
  - libs/table/src/directives/ngp-table-tree-row.directive.ts
  - libs/table/src/index.ts
  - libs/table/src/api/features/expansion/rules.ts (new, candidate home of `expandable`)
  - libs/table/src/api/features/with-tree/nest.ts (guard removal)
---
# Step 7 — expandable rule, remove isExpandable

Decisions: D12, D13, D19, D22; ADR-0032

## Do

Add `expandable(p, { when })` in `withExpansion({ schema })` and `withTree` schema. Remove `isExpandable` and its guard in `nest.ts`. Chevron only on expandable rows. `expand()` with no ids skips hidden and non-expandable rows.

## Watch out

Tree rule replaces structural `hasChildren` when declared; no rule keeps structure (recommended). One `expandable` key per feature. Decide who guards a throwing `when` and the message. Decide whether tree `state()` ignores hidden rows (recommended yes). Decide the panel chevron: `ngp-table-panel-toggle.directive.ts` is outside this step's files. `expand(ids)` is not filtered. Migrate the 3 `isExpandable` specs and rename 2 more in their own commit.

## Out of scope

`starts open` rule (rejected, D12). Panel toggle directive unless decided in.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
