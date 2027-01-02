---
step: 5
type: code
commit: feat
depends_on: [2]
files:
  - libs/table/src/directives/keyboard-nav.ts
  - libs/table/src/directives/ngs-table.directive.ts
---
# Step 5 — Keyboard nav and aria-rowcount skip hidden rows

Decisions: D9

## Do

Keyboard navigation skips hidden rows. `aria-rowcount` omits them; `aria-rowindex` may have gaps.

## Watch out

Decide how pure key maps learn hidden rows (recommended: a `hiddenRowIds` field on `NavOrder`, not pre-filtering, so the treegrid parent lookup keeps working). Decide ArrowLeft on a child of a hidden parent (recommended: stay). The focused row may become hidden: movement must still leave it. Tab stop skips hidden rows. `aria-rowindex` is not renumbered. `totalRowCount` is unchanged. Decide `aria-rowcount` for collapsed tree children and for an overridden `totalRowCount`.

## Out of scope

Select-all and `expand()` skips (steps 6, 7). `data-hidden` (step 4).

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
