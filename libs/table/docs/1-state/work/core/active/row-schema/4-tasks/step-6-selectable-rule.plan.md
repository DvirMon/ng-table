---
step: 6
type: code
commit: feat
depends_on: [3]
files:
  - libs/table/src/api/features/with-selection/feature.ts
  - libs/table/src/api/features/with-selection/utils.ts
  - libs/table/src/index.ts
  - libs/table/src/stories/selection/** (enableRowSelection uses)
---
# Step 6 — selectable rule, remove enableRowSelection

Decisions: D13, D19, D20, D21, D22

## Do

Add `selectable(p, { when })` via `withSelection({ schema })`. Remove `enableRowSelection`, no deprecation. Select-all and header checkbox ignore hidden rows. A selected row that becomes hidden stays in `selectedIds`. `selectionReadonly` is a consumer custom key, not built in.

## Watch out

Rules AND; no rule means every row allowed. `deselect`/`clear` stay ungated. A selected row that becomes hidden stays selected: add no prune (D21). `selectAllIds` needs `hidden` access: decide the core member and what `includeHidden` means now. `initialSelection` is gated at construction, so rule state must be readable then. Migrate the 8 `enableRowSelection` specs in their own commit. Also touch the multi-selection story host and selection fixtures.

## Out of scope

`selectionReadonly` (D20, consumer custom key). Stories beyond keeping compile (step 8).

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
