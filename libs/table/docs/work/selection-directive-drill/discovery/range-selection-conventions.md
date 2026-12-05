# What is the established convention for range selection in a multi-select data grid with row checkboxes, and where do sources disagree?

[Index](..\index.md) · [PRD](..\prd.md) · [Decisions](..\decisions.md) · [Spec](..\spec.md) · [Design](..\design.md) · [Progress](..\tasks\progress.md) <!-- nav -->


[Decisions](../decisions.md) <!-- nav -->

**Date:** 2026-11-28 · **Depth:** standard

## Answer

Everyone agrees on the outline. Shift-click on a row checkbox selects the
inclusive run of rows between an anchor and the clicked row. The rows come
from the current display order, after sort and filter. Rows that cannot be
selected are skipped, rows outside the run keep their state, and in
single-select mode Shift-click behaves like a plain click [S6][S9][S12][S16][S18].

The sources split on three things:

- **The anchor across repeated Shift-clicks.** The anchor stays fixed and the
  run shrinks or grows (AG Grid, React Aria, `@angular/aria`, PrimeNG), or the
  anchor moves to each clicked row (TanStack, MUI) [S7][S9][S12][S16][S18][S20].
- **Select or deselect.** The run always selects, or it takes the clicked
  row's new state [S8][S9][S12][S18].
- **What Shift+Space means.** In the APG listbox it selects a range. In the
  APG grid it selects one row [S1][S2].

TanStack PR #6409 is real but merged into `beta` on 2026-07-12, not into
`main`. The behavior ships in `@tanstack/table-core@9.3.1` [S10][S11].

## Method

- Versions pinned from `registry.npmjs.org/<pkg>/latest` on 2026-11-28:
  - `ag-grid-community@36.3.0` (git tag `b36.3.0`)
  - `@mui/x-data-grid@9.18.0` (tag `v9.18.0`)
  - `@tanstack/table-core@9.3.1`
  - `primeng@22.1.6`
  - `@angular/cdk@22.3.0` and `@angular/aria@22.3.0`
  - `react-stately@3.51.0` and `react-aria@3.53.1`
- Library behavior comes from published bundles on unpkg or source at a
  release tag, read with WebFetch. Docs pages were read separately, and where
  docs and source differ, the source wins.
- WebFetch will not quote more than about 125 characters at a time. Function
  bodies were rebuilt from short exact quotes, line by line. Quotes below are
  exact; the descriptions of control flow are my reading of them.
- APG pages carry no version or modified date (only "© 2026"). They were read
  live on 2026-11-28.
- Gmail has no official help page on Shift-click. Only a Fastmail post (2003)
  and third-party guides turned up. They support the outline only and settle
  nothing.

## Evidence

### 1. Shift-click: add or replace, and select or deselect

- APG listbox: "Shift + Space (Optional): Selects contiguous items from the most recently selected item to the focused item." [S1]
- AG Grid docs: "Users can hold ⇧ Shift and then click a checkbox to **add** a range of adjacent rows to the selection." [S5]
- AG Grid, plain Shift: always `select: partition.keep`, `deselect: partition.discard`. The anchor's state only sets `reset: selectionCtx.selectAll || !!(root && !root.isSelected())`. When the anchor is not selected, the whole selection is cleared and only the run is selected (replace) [S8][S7].
- AG Grid, Shift+Ctrl: when the anchor is not selected this is `// range deselection mode`. This is the only surveyed place where the anchor's state picks deselect [S8].
- TanStack: the range updater starts from the existing selection (add). The value is `checked` from the clicked checkbox, not from the anchor [S9].
- MUI: `selectRowRange({ startId, endId }, !isSelected)`, where `isSelected = apiRef.current.isRowSelected(id)` is the clicked row's state. The range keeps the existing selection (`ids: new Set(currentSelectionModel.ids)`) [S12].
- MUI quirk: Shift-click on a row that is already selected deselects the run from the anchor to the row *before* it (`endId = visibleRowIds[endIndex - 1]`). The clicked row itself stays selected [S12].
- React Aria `extendSelection`: removes the old range (anchor to previous `currentKey`), then adds anchor to `toKey`. Keys outside both ranges are kept, so it always selects [S16].
- `@angular/aria` `selectRange`: always `this.select(item, …)`. It never reads the anchor's state, and it deselects items that leave the run (`this.deselect(item)`) [S18].
- PrimeNG `selectRange`: adds rows (`!this.isSelected(rangeRowData)`). `clearSelectionRange` removes only the previous run, never the whole selection [S14].
- UWP Extended mode: "While pressing Shift: a user can select multiple contiguous items by clicking or tapping the first item in the selection and then the last item in the selection." [S21]

### 2. What sets, moves and resets the anchor

- Plain click or checkbox toggle sets the anchor:
  - AG Grid: `selectionCtx.setRoot(node)` [S8]
  - TanStack: `table._lastSelectedRowId = row.id` [S9]
  - PrimeNG: `this.anchorRowIndex = rowIndex` [S14]
- Ctrl/Cmd-click sets the anchor in AG Grid (`setRoot`) and PrimeNG (it is set before the meta branch runs) [S8][S14].
- **Deselecting a row, three behaviors:**
  - MUI clears the anchor (`lastRowToggled.current = isSelected ? id : null`) [S12].
  - React Aria keeps the old anchor ("If the key is selected, it is removed. The anchor and current key are not changed.") [S16].
  - TanStack and AG Grid move the anchor to the deselected row [S9][S8].
- Repeated Shift-clicks, anchor fixed:
  - AG Grid: "subsequent selections are based off that root"; `extend` / `truncate` move only the end [S7].
  - React Aria: "the anchor stays fixed" [S16].
  - PrimeNG: Shift clicks do not reassign `anchorRowIndex` [S14].
  - `@angular/aria`: no `beginRangeSelection` during a range [S18].
- Repeated Shift-clicks, anchor moves:
  - TanStack: `_lastSelectedRowId = row.id` runs after both range and plain clicks [S9].
  - MUI: `lastRowToggled` is set to the clicked id in range expansion [S12].
- Programmatic writes:
  - AG Grid: `setRoot` when one node is selected through the API (`nodesLength === 1 && source === 'api'`) [S6].
  - TanStack: `_lastSelectedRowId = null` in `resetRowSelection`, `toggleAllRowsSelected` and `toggleAllPageRowsSelected` [S9].
  - `@angular/aria`: `selectAll` re-anchors at the active index [S18].
- Sort, filter and page changes:
  - PrimeNG keys the anchor by index and resets it to null in `sort`, `filter` and `onPageChange` [S14].
  - AG Grid, TanStack and MUI key it by row id and do not reset on sort or filter [S7][S9][S12].
- Anchor row removed or hidden:
  - AG Grid: `getRange()` returns `[]`, and `getRoot(fallback)` can re-root. For a root inside a collapsed group it uses `_nearestDisplayedRow` [S7].
  - TanStack: if the anchor is not at its display index, `selectRowRange` returns false and the click becomes a plain toggle. Nothing clears the stale id [S9].
  - MUI clears the anchor when it leaves the model [S12].

### 3. Keyboard

- APG listbox, multi-select [S1]:
  - Shift+Down/Up: "Moves focus to and toggles the selected state of the next option."
  - Shift+Space: range from the most recently selected item.
  - Ctrl+Shift+Home: "Selects the focused option and all options up to the first option." Ctrl+Shift+End mirrors it.
  - Ctrl+A: "Selects all options in the list."
- APG grid [S2]:
  - "Shift + Space: Selects the row that contains the focus." It "can serve as a shortcut for checking the box when focus is not on the checkbox."
  - "Control + A: Selects all cells."
  - "Shift + Down Arrow: Extends selection one cell down."
  - No anchor or range wording at all.
- APG treegrid, when focus is on a row: "Shift + Down Arrow … extends selection to all the cells in the next row." [S3]
- `@angular/aria` listbox [S19][S17][S18]:
  - Pressing Shift itself sets the anchor: `on(Modifier.Any, 'Shift', () => this.listBehavior.anchor(this.listBehavior.activeIndex()))`.
  - Shift+Arrow is `next({selectRange: true})`, which extends from the anchor and shrinks when the direction reverses.
  - Ctrl+Shift+Home/End use `selectRange`.
  - Ctrl+A is `toggleAll()`, not select-all.
- MUI [S13][S12]:
  - Shift+Space selects or deselects the current row.
  - Shift+Arrow: "Select the current row and the row above or below". The value is `!isNextRowSelected`, so it toggles from the target row's state and does not shrink back toward an anchor.
  - Ctrl+A selects all rows.
- PrimeNG [S14]:
  - Arrows only move focus. There is no Shift+Arrow selection.
  - Shift+Space selects a range from the anchor.
  - Ctrl+Shift+Home/End select to the first or last row.
  - Ctrl/Cmd+A selects all in multiple mode.
- AG Grid [S4]:
  - Space "will select the cell's row, or deselect the row if already selected", and "will not remove any previous selections" in multi mode.
  - The docs list no Shift+Arrow, Shift+Space or Ctrl+A for row selection.
- UWP: "Using the arrow keys, a user can create a contiguous selection starting with the item selected when Shift is pressed." [S21]

### 4. What "between" means

- TanStack: `getRowsInDisplayOrder()` = `getPrePaginatedRowModel()` rows, after sort, filter and expansion and spanning every page. Index is checked with `getDisplayIndex()` [S11].
- TanStack: each row in the range recurses into `subRows` when `selectChildren` (default `true`), so collapsed children of rows in the range are selected too [S9].
- MUI: the range reads `gridExpandedSortedRowIdsSelector(apiRef)`, all pages [S12].
- AG Grid: order comes from `rowModel.getNodesInRangeForSelection`, with top-pinned + main + bottom-pinned rows. `extend` receives `groupSelectsDescendants` [S7][S8].
- React Aria: walks `collection.getKeyAfter` and keeps only `'item'` nodes, so section and header nodes are skipped [S16].
- PrimeNG: indexes into `this.filteredValue || this.value`, which is sorted in place [S14].
- Unselectable rows are skipped:
  - TanStack: `if (!row_getCanSelect(rangeRow) || !row_getCanMultiSelect(rangeRow)) continue;` [S9]
  - MUI: `selectRows` filters through `isRowSelectable` [S12]
  - React Aria: `canSelectItem` [S16]
  - `@angular/aria`: `select` returns early on disabled items [S18]
  - AG Grid docs: unselectable rows "cannot be selected at all, whether using the UI or the API" [S5]
- PrimeNG bug: it calls `isRowSelectable(rangeRowData, rowIndex)` with the clicked row's index, not each row's own index [S14].

### 5. Single-select mode

- Shift-click acts as a plain click:
  - MUI: the range path needs `canHaveMultipleSelection` [S12]
  - AG Grid: the Shift branches need `isMultiSelect` [S8]
  - React Aria: `selectionMode === 'single'` is checked before Shift [S20]
  - TanStack: the range needs `row_getCanMultiSelect`; otherwise it falls back to `row_toggleSelected` [S9]
  - PrimeNG: range only in `isMultipleSelectionMode()` [S14]
  - `@angular/aria`: Shift+click is bound in multi mode only [S19]
- Angular CDK `SelectionModel` has no range, anchor or Shift API. Its public methods are `select`, `deselect`, `setSelection`, `toggle`, `clear`, `isSelected`, `isEmpty`, `hasValue`, `sort` and `isMultipleSelection` [S22].

## Comparison

| Axis | AG Grid 36.3.0 | TanStack 9.3.1 | MUI 9.18.0 | PrimeNG 22.1.6 | React Aria 3.53.1 / Stately 3.51.0 | `@angular/aria` 22.3.0 |
|---|---|---|---|---|---|---|
| Shift-click adds to the selection | yes; replaces if the anchor is not selected [S8] | yes [S9] | yes [S12] | yes [S14] | yes [S16] | yes [S18] |
| Run value | select [S8] | clicked row's new state [S9] | inverse of clicked row's state [S12] | select [S14] | select [S16] | select [S18] |
| Anchor fixed across Shift-clicks | yes [S7] | no, moves [S9] | no, moves [S12] | yes [S14] | yes [S16] | yes [S18] |
| Reversing shrinks the run | yes (`truncate`) [S7] | no [S9] | no [S12] | yes (`clearSelectionRange`) [S14] | yes [S16] | yes [S18] |
| Deselecting a row | moves anchor [S8] | moves anchor [S9] | clears anchor [S12] | moves anchor [S14] | keeps old anchor [S16] | not documented |
| Anchor keyed by | row id [S7] | row id [S9] | row id [S12] | index; reset on sort, filter, page [S14] | key [S16] | index [S17] |
| Skips unselectable rows | yes (docs) [S5] | yes [S9] | yes [S12] | buggy [S14] | yes [S16] | yes [S18] |
| Shift+Arrow selects | no [S4] | no handler (headless) | yes, toggles [S12] | no [S14] | not read | yes, extends from anchor [S19] |
| Shift+Space | not documented [S4] | — | one row [S13] | range [S14] | not read | range [S19] |
| Single mode Shift-click | plain click [S8] | plain toggle [S9] | plain click [S12] | plain click [S14] | plain click [S20] | not bound [S19] |

## Synthesis

- **Fixed anchor vs moving anchor.** This is the main fork.
  - Fixed: the desktop model, where `truncate` and `clearSelectionRange` let a person pull the range back. AG Grid says it models Excel [S7]. React Aria, `@angular/aria` and PrimeNG agree [S16][S18][S14].
  - Moving: TanStack and MUI make each Shift-click start the next run from the last click. That chains runs but cannot shrink one [S9][S12].
  - [D7](..\decisions.md#d7)'s `anchor()` reads as "last row toggled". It needs a separate rule for whether `selectRange` moves the anchor.
- **Select-only vs toggle by the clicked row.**
  - Select-only: the desktop libraries always select the run, so deselecting a run needs Ctrl+Shift (AG Grid) or does not exist [S8][S16].
  - Toggle: the checkbox-first libraries (TanStack, MUI) let Shift-click on a checkbox deselect a run [S9][S12].
  - With checkboxes in every row, the toggle model matches what the clicked checkbox shows. The select-only model can leave a person clicking a checked box and seeing nothing change.
  - Nobody follows the anchor's state with plain Shift. AG Grid follows it only under Ctrl+Shift [S8].
- **Shift+Space depends on role.**
  - APG listbox: a range [S1]. APG grid and treegrid: the focused row [S2][S3].
  - PrimeNG and `@angular/aria` follow the listbox reading [S14][S19]. MUI follows the grid reading [S13].
  - The row is `aria-selected` inside a grid, so the APG grid reading is the one that matches the role.
- **Shift+Arrow is three different things.**
  - APG listbox: move and toggle the next item [S1].
  - APG treegrid: extend [S3]. `@angular/aria` and UWP: extend from the anchor, with shrink [S18][S21].
  - MUI: toggle from the target row's state [S12].

## Against

- APG puts no Shift-click rule in any pattern. It covers keyboard only, so pointer behavior rests entirely on library precedent [S1][S2].
- The moving-anchor libraries (TanStack, MUI) are the headless and checkbox-first ones, the closest peers to `@ngp/table`. On peer evidence alone, the moving anchor wins [S9][S12].

## Not researched

- Handsontable, Syncfusion, DevExtreme, Kendo and Ant Design range semantics.
- The macOS Finder or Apple HIG rule for Shift-click on non-contiguous selections.
- The TanStack v8 (`8.21.3`) row-selection source. Whether v8 lacked range selection was not checked.
- The React Aria keyboard bindings for Shift+Arrow (`useSelectableCollection`).
- The APG multi-select listbox example's JavaScript. Only the pattern text was read.

## Unverified

- The PR #6409 description has no prose. "Display order" and "anchored" come from the CodeRabbit summary on the PR. The behavior claims in this file come from the 9.3.1 source instead [S10][S9].
- I did not confirm that MUI `gridExpandedSortedRowIdsSelector` excludes collapsed tree children and filtered rows. That reading comes from the selector's name. The selector source would confirm it.
- AG Grid checkbox clicks take the plain-click branch. This is inferred from `isRowClicked = source === 'rowClicked'` and the `'checkboxSelected'` source, not traced through every branch [S8][S23].
- AG Grid `selectRange` itself does not check `isRowSelectable`. Skipping relies on the docs claim and on `recomputeSelectable` [S6][S5].
- Gmail: no official Google page found. Its one-page-only range behavior comes from third-party guides and is not cited.

## Convention (where sources agree)

- Shift-click selects the inclusive run from the anchor to the clicked row and keeps rows outside it.
- "Between" means the current display order, after sort and filter. Hidden rows are not walked, and header or section nodes are skipped.
- Rows that cannot be selected are skipped inside the run.
- A plain click or checkbox toggle that selects a row sets the anchor there. Selecting all clears or resets the anchor.
- The anchor is a row id (or key), not an index. PrimeNG is the only index-based outlier, and it has to reset on every sort, filter and page change.
- If the anchor row is gone or hidden, the next Shift-click falls back to a plain toggle or a re-root. It never throws.
- Single-select mode: Shift-click is a plain click.
- Ctrl/Cmd+A selects all rows in multi-select mode. Ctrl+Shift+Home/End select to the first or last row where they are supported.

## Real choices (where sources disagree)

1. **Repeated Shift-clicks.** The anchor stays fixed and the run shrinks or grows (AG Grid, React Aria, `@angular/aria`, PrimeNG). Or the anchor moves to each clicked row and runs chain without shrinking (TanStack, MUI).
2. **Run value.** Always select (AG Grid, React Aria, `@angular/aria`, PrimeNG). Or take the clicked row's toggled state (TanStack, MUI).
3. **The anchor after a deselect.** It moves to the deselected row (TanStack, AG Grid). Or it is cleared (MUI). Or the old anchor is kept (React Aria).
4. **Shift+Space.** It selects the focused row (APG grid and treegrid, MUI). Or it selects a range from the anchor (APG listbox, PrimeNG, `@angular/aria`).
5. **Shift+Arrow.** It extends from the anchor, with shrink (`@angular/aria`, UWP, APG treegrid "extends"). Or it toggles the next row (APG listbox, MUI).

## Sources

| | Source | Version | Verified |
|---|---|---|---|
| S1 | https://www.w3.org/WAI/ARIA/apg/patterns/listbox/ | live 2026-11-28 | yes — page read; it has no "anchor" term, only "most recently selected item" |
| S2 | https://www.w3.org/WAI/ARIA/apg/patterns/grid/ | live 2026-11-28 | yes — page read; it has no anchor or range wording |
| S3 | https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/ | live 2026-11-28 | yes — page read |
| S4 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/keyboard-navigation/index.mdoc | 36.3.0 | yes — mdoc read; only Space is documented for rows |
| S5 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-selection-multi-row/index.mdoc | 36.3.0 | yes — mdoc read; it says "add", but the source shows a replace when the anchor is not selected |
| S6 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/packages/ag-grid-community/src/selection/selectionService.ts | 36.3.0 | yes — source read |
| S7 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/packages/ag-grid-community/src/selection/rowRangeSelectionContext.ts | 36.3.0 | yes — source read; fixed root, extend and truncate |
| S8 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/packages/ag-grid-community/src/selection/baseSelectionService.ts | 36.3.0 | yes — source read; `inferNodeSelections` corrected the docs' "add" claim |
| S9 | https://unpkg.com/@tanstack/table-core@9.3.1/dist/features/row-selection/rowSelectionFeature.utils.js | 9.3.1 | yes — published bundle read; the anchor moves on every click, which the PR does not state |
| S10 | https://github.com/TanStack/table/pull/6409 | merged 2026-07-12 into `beta` | yes — page read; the claim "merged 2026-07" holds, but the target was `beta` and the author wrote no description |
| S11 | https://unpkg.com/@tanstack/table-core@9.3.1/dist/core/rows/coreRowsFeature.utils.js | 9.3.1 | yes — `table_getRowsInDisplayOrder` body read |
| S24 | https://unpkg.com/@tanstack/table-core@9.3.1/dist/features/row-selection/rowSelectionFeature.types.d.ts | 9.3.1 | yes — `ToggleSelectedOptions`, `enableRowRangeSelection` (default `true`) and `isRowRangeSelectionEvent` read |
| S12 | https://raw.githubusercontent.com/mui/mui-x/v9.18.0/packages/x-data-grid/src/hooks/features/rowSelection/useGridRowSelection.ts | 9.18.0 | yes — source read; found the moving anchor, the anchor cleared on deselect, and the deselect run ending one row before the click (not in the docs) |
| S13 | https://raw.githubusercontent.com/mui/mui-x/v9.18.0/docs/data/data-grid/accessibility/accessibility.md | 9.18.0 | yes — docs source read |
| S25 | https://raw.githubusercontent.com/mui/mui-x/v9.18.0/docs/data/data-grid/row-selection/row-selection.md | 9.18.0 | yes — docs source read; it names no anchor concept |
| S14 | https://unpkg.com/primeng@22.1.6/fesm2022/primeng-table.mjs | 22.1.6 | yes — bundle read in offset chunks of 0, 150000 and 200000; found the `isRowSelectable` index bug |
| S16 | https://unpkg.com/react-stately@3.51.0/dist/private/selection/SelectionManager.mjs | 3.51.0 | yes — bundle read |
| S17 | https://unpkg.com/@angular/aria@22.3.0/fesm2022/_list-chunk.mjs | 22.3.0 | yes — bundle read |
| S18 | https://unpkg.com/@angular/aria@22.3.0/fesm2022/_list-typeahead-chunk.mjs | 22.3.0 | yes — `ListSelection` read |
| S19 | https://unpkg.com/@angular/aria@22.3.0/fesm2022/_option-chunk.mjs | 22.3.0 | yes — `ListboxPattern` key and click bindings read; Shift keydown sets the anchor |
| S20 | https://unpkg.com/react-aria@3.53.1/dist/private/selection/useSelectableItem.mjs | 3.53.1 | yes — bundle read |
| S21 | https://learn.microsoft.com/en-us/uwp/API/windows.ui.xaml.controls.listbox.selectionmode?view=winrt-22621 | page 2017-02-08 | yes — Remarks table read |
| S22 | https://unpkg.com/@angular/cdk@22.3.0/fesm2022/_selection-model-chunk.mjs | 22.3.0 | yes — bundle read; no range API |
| S23 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/packages/ag-grid-community/src/selection/checkboxSelectionComponent.ts | 36.3.0 | yes — source read; passes `'checkboxSelected'` and the raw event |
| S26 | https://www.fastmail.com/blog/new-feature-use-shift-key-to-select-range-of-emails/ | 2003-10-20 | yes — read; supports only "click first, Shift-click last" |
