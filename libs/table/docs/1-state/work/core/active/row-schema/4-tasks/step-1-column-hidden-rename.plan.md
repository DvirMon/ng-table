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
  - libs/table/src/index.ts
  - libs/table/src/mutations/update-columns.ts
  - libs/table/src/engine/columns-schema/wire-columns-schema.ts (stateOf fallback `?? false`)
  - libs/table/src/columns-schema/types.ts
  - libs/table/docs/2-columns/reference/column-metadata.md
  - the ~17 specs naming `visible`
---
# Step 1 — Rename column visible to hidden

Decisions: D18, D23

## Do

Rename `ColumnDef.visible` to `hidden`, `setColumnVisible` to `setColumnHidden`, `visible()`/`visibleAsync()` to `hidden()`/`hiddenAsync()`, and update `stateOf`. Default flips to `false`; combine rule flips from AND to OR. No aliases. Update stories and `columns.md` in this step.

## Watch out

Rename `toggleColumnVisibility`/`toggleColumnVisible` to `toggleColumnHidden` too (D23, no leftover names). Renamed specs must flip their booleans, not only names. `flattenVisible`, `visibleColumns` and "visible rows" mean row/render visibility: leave them. Red-phase compile: type-only field renames cannot be stubbed, so the spec typecheck gate moves after green for this step.

## Out of scope

Row `hidden` (step 3). Any new behaviour. Aliases.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
