# Row Editing: review for the docs-site proof of concept

Scope: the library's row-editing capability, reviewed as the first page of the docs site.
Sources read: `libs/table/docs/1-state/features/row-editing.md` (740 lines), `src/index.ts`,
`api/features/with-row-edit.ts`, `with-optimistic.ts`, `mutations/row-edit-mutations.ts`,
`mutations/optimistic-mutations.ts`, `src/forms/index.ts`, `stories/row-edit/row-edit.mdx`,
and the site spec `design-handoff/specs/pages/Doc Article.md`.
Not read yet: `0-product/row-editing.md` (780 lines), `decisions/row-editing.md`, the story hosts.

## Public surface (verified against `src/index.ts`)

| Kind                                    | Names                                                                                                                                                                                                                       |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Features                                | `withRowEdit(config?, derive?)`, `withOptimistic(derive?)`                                                                                                                                                                  |
| Config                                  | `WithRowEditConfig { multiple?: boolean \| (() => boolean) }`                                                                                                                                                               |
| Members                                 | `editing` (writable view), `pending`, `pendingOps`, `unconfirmed`; `draft` (`withRowEdit` only)                                                                                                                             |
| Gated updaters                          | `beginEdit`, `createRow`, `endEdit`, `clearEdit`                                                                                                                                                                            |
| Rollback updaters                       | `captureEdit`, `releaseEdit`, `revertEdit`, `discardEdit`, `removeEdit`, `patchEdit`, `swapRowId`                                                                                                                           |
| Row writers (shared)                    | `insertRow`, `removeRow`, `patchRow`                                                                                                                                                                                        |
| Types                                   | `EditingState`, `EditingUpdater`, `EditingUpdaterContext`, `PendingOp`, `RowRestorePoint`, `RowSnapshot`, `SnapshotMap`, `BeginEditOptions`, `PatchEditOptions`, `WithRowEditConfig`, `RowEditMembers`, `OptimisticMembers` |
| Secondary entry `ng-signal-table/forms` | `NgTableRowFieldDirective`, `NgTableRowFieldContext`                                                                                                                                                                        |

The spec's "eleven updaters" matches the exports (7 rollback + 4 gated).

## Problems in the source doc

1. **The file is corrupted.** `row-editing.md` has 112 mojibake sequences (`ג€”` for an em dash, `ג…` for a check mark). No other doc in `libs/table/docs` has them. It must be repaired before any loader reads it.
2. **Spec is behind the code.**
   - `endEdit(id, partial?)` takes an optional `partial` that merges into `data` before closing. The spec table shows only `endEdit(id)`.
   - `createRow` has an array overload that opens many rows in one write. The spec does not mention it.
   - `§8` says nine stories; `row-edit.mdx` says ten (adds Grouping × Editing).
3. **Contributor text, not consumer text.** The spec is built around decision numbers (D24, RE60, D45), gap numbers and rejected alternatives. A consumer page must drop all of it and keep only what the code does today.
4. **Do not document unsettled API.**
   - `draft` has no decision record (RE67/RE68) and ADR-0015 would move it.
   - ADR-0013 (accepted, not built) renames `endEdit` into `commitEdit` + `closeEdit` and removes `beginEdit({ insert })`.
   - A removal rename for `removeEdit`/`patchEdit` is flagged but undecided.
   - Mark these as "may change" or leave them out of the first page.
5. **Open questions that affect the page.** O11 (a `rowEditChanged` event) and O19 (an `editableRow` schema helper) are undecided. No keyboard handling ships (Escape/Enter), so the page must say so.
6. **Stale cross-references.** The `apps/demo` paths are gone. The spec says `none of them has adopted unconfirmed yet` for story hosts. Re-check before copying.

## Proposed page: `/state-layer/row-editing` (Doc Article)

Order follows the archetype rule: eyebrow, H1, lede, then H2s. The page needs 2 or more H2s for a TOC.

| H2                               | Content                                                                                                                       | Source                                        |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Choose your shape                | 3-row table: live, live + rollback, gated. Callout: start with live.                                                          | spec §Executive Summary                       |
| Live table                       | Signal Forms over the same signal; `debounce` commit boundary; per-cell disabled. Preview window with the `live-table` story. | spec §1                                       |
| Rollback with `withOptimistic()` | focus/blur flow; `pending`, `pendingOps`, `unconfirmed`; create/update/delete, never move. Preview: `live-optimistic`.        | spec §2                                       |
| Gated table with `withRowEdit()` | `multiple` config; `draft`; Cancel flow. Previews: gated single/multiple/bulk.                                                | spec §3, §6                                   |
| Updaters                         | Two tables (rollback, gated) with effect and no-op rule.                                                                      | spec §4, checked against source               |
| Recipes                          | Cancel, add blank row, delete with rollback, pessimistic save, optimistic save, external write. One code block each.          | spec §5                                       |
| Combining with other features    | Sorting and grouping while a row is open.                                                                                     | stories `sorting-editing`, `grouping-editing` |
| Limits                           | No triggers, no form, no actions, no keyboard, no move rollback, `multiple` is optimistic-only.                               | spec §7, §9                                   |
| Reading the form field for a row | `NgTableRowFieldDirective` from `ng-signal-table/forms`, `sourceIndex`.                                                       | spec §1                                       |

Two page-level questions: the API tables (updaters, members, config) may belong on a
separate API Reference page (its archetype spec exists in the handoff); and live demos can
only be links or screenshots until the demo decision is made.

## What the POC proves

One real page that goes through: frontmatter, headings → TOC, code fences with highlighting,
callouts, tables, prev/next, search entry. If the row-editing page renders correctly with the
existing design-system components, the loader and renderer design holds for the rest.

## Next steps (not started)

1. Repair the file encoding of `row-editing.md`.
2. Read `0-product/row-editing.md` and the decisions log for anything the page must carry.
3. Write `apps/site/content/state-layer/row-editing.md` for consumers (D1 in the plan).
4. Build the loader + renderer against that one file.
