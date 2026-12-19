---
step: 9
type: docs
commit: docs
depends_on: [1, 4, 5, 6, 7]
files:
  - libs/table/docs/0-product/*.md, 1-state/features/*.md
  - libs/table/docs/adr/0022-render-row-cell-values.md
  - libs/table/CLAUDE.md
---
# Step 9 — Docs, ADR-0022 note, invariants

Decisions: D6, D20, D23

## Do

Update the owed specs. Add header note to ADR-0022 pointing at ADR-0031 (rule state only). Keep `libs/table/CLAUDE.md` to invariants, no status. Keep `hidden` (marked) apart from ADR-0017 "hidden" (removed).

## Watch out

`hidden` (marked, stays in `rows()`) is not ADR-0017 "hidden" (removed). Drop all status words from `libs/table/CLAUDE.md`. Run `npm run llms` / `llms:check` and `table:status` if specs' frontmatter changes.

## Out of scope

Code changes. Reintroducing aliases in docs.

## Done when

`nx run shared-table:typecheck` clean (run again after any `.ts` fix), `typecheck-spec` clean, no leftover old names.
