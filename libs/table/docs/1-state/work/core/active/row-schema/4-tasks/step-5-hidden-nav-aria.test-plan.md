# Step 5 test plan — Keyboard nav and aria-rowcount skip hidden rows

Step: [step-5-hidden-nav-aria.plan.md](step-5-hidden-nav-aria.plan.md) · Spec: `libs/table/src/directives/keyboard-nav.grid.spec.ts`, `libs/table/src/directives/keyboard-nav.tree.spec.ts` (pure key maps), `libs/table/src/directives/ngp-table.directive.spec.ts` (wiring, Tab stop, `aria-rowcount`)

## Harness
- This step depends only on step 2, and `withRowSchema` arrives in step 3. The directive specs therefore mark a row hidden through step 2's engine `hidden` slot. Use a small test-only feature declared with `createTableFeature`. Put that feature and the hidden-row fixtures in `table.mock.ts`, not inline (lib CLAUDE.md). Its exact shape comes from step 2 (see Open).
- Keyboard specs follow the `setupGrid` pattern already used in `ngp-table.directive.spec.ts`. Append `root` to `document.body`. Call `flush()` (`TestBed.tick()` and then `detectChanges()`). Dispatch a real `KeyboardEvent` with `bubbles`/`cancelable`. Clear `document.body` in `afterEach`. Do not mock `nextGridTarget`/`nextTreegridTarget`: the bug under test is in the directive passing hidden rows to them.
- Render the hidden row in the template (the consumer's CSS-hide case). Do not skip it with `@if`. Its cells must exist, so a missed skip puts DOM focus visibly on the hidden row's cell. It does not get absorbed by the "no element" path.
- `aria-rowindex` stays `index + 1` and is not renumbered. So the existing `cell(rowId, col)` lookup by `[aria-rowindex]` stays valid while a row is hidden: hidden row 2 keeps index 2.
- Pure key-map specs build `NavOrder`/`TreegridNavOrder` literals, as in the sibling `keyboard-nav.*.spec.ts` files. No TestBed.
- For a treegrid use `createTaskTreeTable` from `table.mock.ts`. For a flat grid use `mockRows` (ids 1..3) with `createGridTable`.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| D9-nav | Keyboard navigation skips hidden rows (D9 bullet 1) | A, B, D, E, F, G, H, K. PageDown counting only visible rows is over budget (C) |
| D9-aria | `aria-rowcount` leaves hidden rows out (D9 bullet 4) | Not tested: both seams (I, J) are over budget, low damage. See Open |
| D9-rowindex | `aria-rowindex` may have gaps (D9 bullet 4) | Not tested: no code change. `ngpTableRow` keeps binding `index + 1`, and gaps are what it already does |
| D6-counts | Paging and row counts (`totalRowCount`) still include hidden rows | Not this step's test. This step must not change `totalRowCount`; only `ariaRowCount` in the directive changes |

## Seams (red→green order; A–E are pure key-map seams, F–H and K are directive seams after A)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | grid order rows 1,2,3, row 2 hidden, body cell on row 1, ArrowDown → row 3 same column | skips a hidden row on ArrowDown and ArrowUp | high/high | The arrow step lands on the hidden row. Red: the current code has no hidden input |
| B | Same order, row 3 hidden, Ctrl+End from row 1 → last visible row, last column | lands Ctrl+End on the last visible row | high/low | The edge target (`lastRow`) ignores hidden rows when only the one-step moves skip. Red |
| D | Header cell, row 1 hidden, ArrowDown → row 2 at that column | moves from a header cell to the first visible row | high/low | The header path (`nextFromHeader`, `stopAt(0)`) is its own branch and skips nothing. Red |
| E | Treegrid: parent P is hidden, child C is focused as a row, ArrowLeft → result per Open 2 (recommendation: stays on C) | does not move to a wrong parent when the parent row is hidden | high/low | If hidden rows are filtered out before `parentIndexOf`, the earlier row with a smaller depth can be a different branch's row. Red. Blocked on Open 2 |
| F | Treegrid row target on row 1, row 2 hidden, ArrowDown → row 3 as a row target | skips a hidden row when moving between treegrid rows | high/high | `nextFromRow`/`rowStopAt` is a separate path from the grid map. A fix only in `nextFromBody` misses it. Red |
| K | Directive: `GridHost` variant with row 2 hidden, focus cell(1,'id'), ArrowDown → `table.focus()` and `document.activeElement` on row 3 | skips a hidden row when arrowing through the grid | high/high | The directive never passes the hidden state into the order (wiring). A–F stay green while this fails. Red |
| G | Directive: focus on row 2, then row 2 becomes hidden, ArrowDown → row 3, `defaultPrevented` true | moves out of the focused row after it becomes hidden | high/low | The directive drops the current row along with the other hidden rows, so `indexOf` returns -1, the key returns `null`, and focus gets stuck. This mirrors the existing rule for a group row with no element. Red |
| H | Directive: row 1 hidden, nothing focused → the only `tabindex="0"` is on row 2's first cell | puts the Tab stop on the first visible data row | high/high | `activeTarget` uses `renderRows().find(kind !== 'group')` and puts the Tab stop on a hidden row, so a consumer who skips that row with `@if` leaves the grid with no Tab stop. Red |

## Not tested
- C: PageDown from row 1, page size 2, row 2 hidden → row 4 — `over budget — damage low, likelihood low`
- I: rows 1..3 with row 2 hidden → `aria-rowcount="2"`; un-hiding row 2 → `"3"` — `over budget — damage low, likelihood high`
- J: no hidden slot claimed → `aria-rowcount` equals `totalRowCount()` — `over budget — damage low, likelihood high`
- `hidden` defaults to false without a row schema — step 2's engine slot owns it, so it is tested there
- Group header rows and hidden rows together — group rows carry no row rule, and the existing filter for group rows with no element is untouched
- Column ids in the nav order — unchanged by this step, `covered by keyboard-nav.grid.spec.ts`

## Open
- Decide: how do I and J come back? They are the only coverage for `aria-rowcount`. Recommendation: bring back I (one test: hide row 2, expect 2, un-hide it, expect 3). It covers D9-aria at the cost of a 9th seam.
- Decide (Open 2): ArrowLeft on a treegrid child whose parent is hidden. (a) Stay on the child. (b) Go to the nearest visible ancestor. (c) Go to the hidden parent anyway. Recommendation: (a), the same as a top-level row, because the parent is not a reachable stop. Seam E asserts whichever is chosen.
- Signature not decidable from the outline: how the pure key maps learn about hidden rows. The outline lists `keyboard-nav.ts`, which points to a new field on `NavOrder` (for example `hiddenRowIds?: ReadonlySet<RowId>`). If the directive pre-filters the order instead, the parent lookup in E breaks, and A–F become directive tests. Fix the shape before the red phase.
- Signature not decidable from step 2's outline: the spec shape of the `hidden` engine slot that the test-only feature uses. Alternative: add `depends_on: [3]` to this step and use `withRowSchema(hidden(p, { when }))`. That makes this step run after step 3 instead of alongside it.
- Undecided: where `ariaRowCount` gets the hidden count for rows outside `renderRows()` (collapsed tree children are counted in `totalRowCount`). This needs a store-level count or a hidden lookup by `RowId` from step 2.
- Undecided: when a feature overrides `totalRowCount` (for example a server total, ADR-0005), is `aria-rowcount` that total minus the local hidden count, or the override unchanged?
- Confirm scope: H (the first Tab stop skips hidden rows) is read as part of "keyboard navigation skips hidden rows". D9 does not name it.
