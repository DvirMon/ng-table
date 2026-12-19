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
---
# Step 2 — Row rule state in the engine

Decisions: D1, D4, D6, D9, D10; ADR-0031

## Do

Add `createRowMetaKey`, `metadata`, commutative reducers, one lazy signal per row kept by `RowId`, `row.hidden()`, `row.meta(KEY)()`. `hidden` is an engine slot (default false) in `PIPELINE_BEHAVIOR_KEYS`. Extend `RenderNode` Omit list. Open for spec: node release for removed rows.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
