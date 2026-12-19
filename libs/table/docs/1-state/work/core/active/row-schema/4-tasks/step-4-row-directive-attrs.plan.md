---
step: 4
type: code
commit: feat
depends_on: [2]
files:
  - libs/table/src/directives/ngp-table-row.directive.ts
  - libs/table/src/engine/row-rules/
---
# Step 4 — Row directive writes data-* attributes

Decisions: D6, D10; ADR-0026

## Do

Write `data-hidden` and each key's `attr` per ADR-0026: true present, false/undefined/null absent, string/number as value. Refuse `attr` clashing with `data-row-kind`, `data-depth`, `data-hidden`. Decide in spec: two keys sharing one attr.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
