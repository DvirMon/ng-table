---
step: 2
type: code
commit: feat
depends_on: []
files:
  - libs/table/src/engine/row-rules/ (new)
  - libs/table/src/engine/slots.ts
  - libs/table/src/engine/render-stages.ts
  - libs/table/src/api/types.ts
  - libs/table/src/engine/core.ts
  - libs/table/src/engine/compose-table.ts
  - libs/table/src/api/create-table-feature.ts (PIPELINE_BEHAVIOR_KEYS, mergeDerivedSpec)
  - libs/table/src/api/features/compose-features.ts
---
# Step 2 — Row rule state in the engine

Decisions: D1, D4, D6, D9, D10; ADR-0031

## Do

Add `createRowMetaKey`, `metadata`, commutative reducers, one lazy signal per row kept by `RowId`, `row.hidden()`, `row.meta(KEY)()`. `hidden` is an engine slot (default false) in `PIPELINE_BEHAVIOR_KEYS`. Extend `RenderNode` Omit list. Open for spec: node release for removed rows.

## Watch out

The slot name and entry shape on `TableFeatureSpec` are undecided: fix them first (blocks red phase). Decide: engine-internal `metadata` writer vs a second exported `metadata` (name clash at `index.ts:78`). Decide the unit for ADR-0014 report de-duplication with per-row nodes, and whether synthesized group rows (`data === null`) skip rules. Reducers must be commutative (ADR-0020 §137).

## Out of scope

`withRowSchema`, `hidden()` rule (step 3). Writing `data-*` (step 4). Library readers of `hidden` (steps 5-7). Node release timing for removed rows, unless chosen here.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
