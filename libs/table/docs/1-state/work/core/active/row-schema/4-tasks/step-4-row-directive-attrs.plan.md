---
step: 4
type: code
commit: feat
depends_on: [2]
files:
  - libs/table/src/directives/ngs-table-row.directive.ts
  - libs/table/src/engine/row-rules/
---
# Step 4 — Row directive writes data-* attributes

Decisions: D6, D10; ADR-0026

## Do

Write `data-hidden` and each key's `attr` per ADR-0026: true present, false/undefined/null absent, string/number as value. Refuse `attr` clashing with `data-row-kind`, `data-depth`, `data-hidden`. Decide in spec: two keys sharing one attr.

## Watch out

Decide how the directive learns which keys have an `attr`: recommended a read-only store member filled by `metadata` registration. Decide `attr` form: recommended bare suffix, library adds `data-`, refuse a leading `data-`. Decide shared-`attr` refusal at table construction. `true` writes `""`, never `"true"`. Never write `aria-*` or classes.

## Out of scope

Hidden-row skipping in nav/select/expand. Existing `data-row-kind`, `data-depth` bindings.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
