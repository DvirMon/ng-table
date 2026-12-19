---
step: 5
type: code
commit: feat
depends_on: [2]
files:
  - libs/table/src/directives/keyboard-nav.ts
  - libs/table/src/directives/ngp-table.directive.ts
---
# Step 5 — Keyboard nav and aria-rowcount skip hidden rows

Decisions: D9

## Do

Keyboard navigation skips hidden rows. `aria-rowcount` omits them; `aria-rowindex` may have gaps.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
