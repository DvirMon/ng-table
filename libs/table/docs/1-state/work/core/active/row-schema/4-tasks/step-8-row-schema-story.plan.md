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

## Watch out

Compose `withSelection`, `withExpansion`/`withTree` and `withRowSchema` in one host. Show hidden rows skipped by nav and select-all, a selected row that becomes hidden, and a key with `attr`.

## Out of scope

Library code changes. Docs (step 9).

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
