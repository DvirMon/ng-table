---
step: 8
type: story
commit: feat
depends_on: [4, 5, 6, 7]
files:
  - libs/table/src/stories/row-schema/ (new)
---
# Step 8 — Row schema story

Decisions: D6, D9, D10, D21

## Do

One story: hidden, selectable, expandable, and a custom key with `attr`. Executor: `story:implementer`.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
