---
step: 1
type: code
commit: refactor
depends_on: []
files:
  - libs/table/src/api/types.ts
  - libs/table/src/columns-schema/rules.ts
  - libs/table/src/engine/columns.ts
  - libs/table/src/stories/** (uses of visible)
  - libs/table/docs/1-state/columns.md
---
# Step 1 — Rename column visible to hidden

Decisions: D18, D23

## Do

Rename `ColumnDef.visible` to `hidden`, `setColumnVisible` to `setColumnHidden`, `visible()`/`visibleAsync()` to `hidden()`/`hiddenAsync()`, and update `stateOf`. Default flips to `false`; combine rule flips from AND to OR. No aliases. Update stories and `columns.md` in this step.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
