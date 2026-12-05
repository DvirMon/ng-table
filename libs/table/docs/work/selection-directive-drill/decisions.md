# Decisions: selection-directive-drill

[Index](index.md) · [PRD](prd.md) · [Decisions](decisions.md) · [Spec](spec.md) · [Design](design.md) · [Progress](tasks\progress.md) <!-- nav -->


[Decisions](decisions.md) <!-- nav -->

- Ticket: #61 — drill `libs/table/docs/3-ui/directives/selection.md` (`spec: stub` → `spec: drilled`).
- Domain path: `libs/table` (issue named `libs/shared/table`, which does not exist; confirmed by user).
- Route: grill (issue readiness `needs:grill`).
- PRD: not written (`prdWriter: story:discovery` owns it; none present).

## Aspects

| Aspect | Hand-off team | Status |
| --- | --- | --- |
| 1. Directive surface and ARIA states (roles, `aria-selected`, `aria-multiselectable`, checkbox, select-all) | library (`libs/table`) | locked 2026-11-28 |
| 2. Range model and selection keys (anchor, Shift-click, Space/Shift+Space/Shift+Arrow/Ctrl+A on the ADR-0030 key model) | library (`libs/table`) | locked 2026-11-28 |
| 3. Announcements and focus (live messages, focus after selection writes) | library (`libs/table`) | locked 2026-11-30 |

## Ranking

- Core: directive surface and ARIA states (aspect 1); anchor/range model (aspect 2, first half).
- Dependent: selection keys (needs aspects 1 and the anchor model); announcements (needs aspect 1, the anchor model, and a table-wide announcer that does not ship yet — `docs/3-ui/cross-cutting/accessibility.md`).
- Leaf: accessible names (consumer-owned, ADR-0029 category 3); hidden/inert content and reduced motion (likely not applicable).

## Findings

- Keyboard navigation itself (roving tabindex, arrows, single Tab stop) is decided and shipped by ADR-0030; U3's "roving focus / Tab containment" half is no longer selection's to decide. Selection only plugs keys in (bubble-phase handler + `preventDefault()`, `docs/3-ui/directives/core.md:199`).
- Core nav binds no Space and returns `null` for every Shift combination (`src/directives/keyboard-nav.ts`), so Space reaches a native checkbox and Shift+Arrow is free.
- No selection directive ships. `selection.md` calls the checkbox directive "shipped"; that is wrong. `aria-selected` is hand-bound only in story hosts.
- No live announcer ships; ADR-0029 category 8 settled ownership, not mechanism.
- No capability decisions log exists for selection (`docs/decisions/` has none).

## Entries

<a id="d1"></a>
### [D1](#d1) — Drill scope is selection's full ADR-0029 a11y contract (grill, 2026-11-28)

The drill covers all nine ADR-0029 categories for selection, range select included, each decided or marked "not applicable" with a reason. Not just range select, not just closing the stub.

<a id="d2"></a>
### [D2](#d2) — The row directive binds `aria-selected` (grill, 2026-11-28)

`ngpTableRow` binds `aria-selected="true|false"` automatically whenever `withSelection()` is composed. The attribute is absent on rows where `isSelectable(id)` is false. No separate row directive and no dependency on a checkbox directive: a table selected by row click alone still gets `aria-selected`. Aspect 1.

<a id="d3"></a>
### [D3](#d3) — `aria-multiselectable` unless multi-select is literally off (grill, 2026-11-28)

The table host binds `aria-multiselectable="true"` whenever `withSelection()` is composed and `enableMultiRowSelection` is anything but the literal `false`. A per-row function counts as multi: some rows can be selected together. The function is never evaluated to decide the attribute, so it never flips at runtime. Absent when `enableMultiRowSelection: false`. Aspect 1.

<a id="d4"></a>
### [D4](#d4) — Select-all counts selectable ids only (grill, 2026-11-28)

`[ngpTableSelectAllFor]="ids"` filters `ids` through `isSelectable` before it computes `checked`/`indeterminate` and before it writes. All selectable ids selected → checked; some → indeterminate; none → unchecked. Click when checked → `deselect(selectable)`; otherwise → `select(selectable)`. `selectionStateOf` is unchanged; the filtering lives in the directive. Aspect 1.

<a id="d5"></a>
### [D5](#d5) — Selection directives expose state; any checkbox binds it (grill, 2026-11-28)

`ngpTableSelectionCheckbox` (one row) and `[ngpTableSelectAllFor]` (an id set) both ship. Each exposes `checked()`, `indeterminate()`, `disabled()` and `toggle()` through `exportAs` (`ngpTableSelectionCheckbox`, `ngpTableSelectAll`). Any checkbox (a design-system component, Material, PrimeNG, `model()`-only components, plain markup) binds those in the template, using public Angular API only. On a native `<input type="checkbox">` the directive also binds `checked`/`indeterminate`/`disabled`/`change` itself, so it needs zero bindings; that is a convenience, not the contract.

Supersedes state-layer [D6](#d6) (`1-state/work/selection/archive/with-selection/2-decisions.md:73`, native-only plus a hand-written directive recipe). Rejected: keeping the [D6](#d6) recipe (one-off code per design system, nothing warns); auto-wiring through `NG_VALUE_ACCESSOR` (misses `model()`-only components, has no `indeterminate`). The row's `aria-selected` ([D2](#d2)) does not depend on either directive. Aspect 1. → capability-log row pending: selection has no capability decisions log yet.

<a id="d6"></a>
### [D6](#d6) — Select-all in single mode is harmless, with a dev warning (grill, 2026-11-28)

The consumer builds the UI (ADR-0026) and normally renders no select-all when `enableMultiRowSelection: false`. If they do anyway, `[ngpTableSelectAllFor]` returns `disabled() === true`, `toggle()` does nothing (so `select()` never throws), and dev mode warns once that select-all does nothing in single mode. No throw at construction. Aspect 1.

<a id="d7"></a>
### [D7](#d7) — The range anchor lives in the selection store (grill, 2026-11-28)

`withSelection()` holds the anchor: `anchor(): RowId | null`, the last row toggled or selected on its own. A new verb `selectRange(toId)` writes every row between the anchor and `toId`. Directives only call it on Shift-click / Shift+Arrow. The engine clears the anchor when its row is removed. Code (a toolbar button, a test) can call `selectRange` without any directive, and tables rendered without directives get ranges too.

Overrides the product doc's OQ-5 recommendation (anchor in the directive layer, `0-product/selection.md:685`). Grounds: state-layer [D3](#d3) (a directive never stores a fact) and ADR-0030 (focused position held in the store). Rejected: anchor held privately by `ngpTable` (breaks [D3](#d3), goes stale on row removal, no programmatic range); anchor tracked by the consumer (already rejected in `3-ui/work/selection-stories/1-gap-analysis.md:383` — ships the pattern the directive replaces). Aspect 2. → capability-log row pending: selection has no capability decisions log yet.

<a id="d8"></a>
### [D8](#d8) — The shared announcer is its own issue; selection states only its messages (grill, 2026-11-28)

This ticket does not design the table-wide live announcer (ADR-0029 category 8; mechanism still open in `docs/3-ui/cross-cutting/accessibility.md`). It records only what selection announces: which writes announce and the default text, overridable by the product. The announcer itself gets a separate cross-cutting issue that sorting, expansion and selection all use. U4 (`0-product/selection.md`, no SR announcement convention) is re-deferred to that issue for the mechanism; the message contract is decided here. Rejected: designing the announcer here (a table-wide mechanism shaped by one feature); skipping announcements (leaves an ADR-0029 category empty). Aspect 3.

<a id="d9"></a>
### [D9](#d9) — Range selection follows the agreed convention (grill, 2026-11-28)

Where every surveyed source agrees (`discovery/range-selection-conventions.md`):

- A range is every row from the anchor to the target, both ends included; rows outside it keep their state.
- "Between" is current display order (after sort and filter); hidden rows and group headers are not counted.
- Unselectable rows (`isSelectable` false) inside the range are skipped.
- A plain click or checkbox toggle that selects a row makes it the anchor. Select-all resets the anchor.
- The anchor is a row id, never an index (an index forces a reset on every sort, filter and page change).
- Anchor row removed or hidden: the next Shift-click acts as a plain toggle. Nothing throws.
- Multi-select off: Shift-click is a plain click.
- Ctrl/Cmd+A selects all rows (selectable ones, per [D4](#d4)).

Aspect 2. Extends [D7](#d7).

<a id="d10"></a>
### [D10](#d10) — Fixed anchor: a range grows and shrinks from it, and always selects (grill, 2026-11-28)

`selectRange(toId)` never moves the anchor. Consecutive Shift-clicks re-run from the same anchor: the store remembers the last run and replaces it, so click 3 → Shift-click 7 → Shift-click 5 ends at {3..5} (6 and 7, added only by the previous run, are removed). Rows selected before the anchor was set (e.g. 10 and 12) are kept. A range always selects, whatever the anchor row's state. The anchor follows [D7](#d7)'s definition: the last row toggled or selected on its own, including a deselect. Sources: AG Grid, React Aria, `@angular/aria`, PrimeNG (`discovery/range-selection-conventions.md`). Rejected: moving anchor with the range taking the clicked checkbox's state (TanStack, MUI) — runs never shrink and Shift+Arrow would need a different rule from the mouse. Aspect 2.

<a id="d11"></a>
### [D11](#d11) — Selection keys follow the APG grid/treegrid patterns (grill, 2026-11-28)

The host role is `grid`/`treegrid` (ADR-0030), so the APG grid and treegrid patterns govern, not the listbox pattern:

- `Shift+Space`: selects the row that contains focus, and makes it the anchor ([D9](#d9)).
- `Shift+ArrowDown`/`Shift+ArrowUp`: moves focus one row and runs `selectRange` to the new focused row; reversing direction shrinks the run ([D10](#d10)).
- `Ctrl/Cmd+A`: selects all selectable rows ([D4](#d4), [D9](#d9)).
- `Shift+ArrowLeft`/`Shift+ArrowRight`: not bound (row selection only; core nav already ignores Shift combinations).
- `Space` alone stays the native checkbox's (core nav binds no Space).
- Multi-select off: `Shift+Arrow` and `Ctrl/Cmd+A` do nothing; `Shift+Space` selects the focused row.

Keys plug in the ADR-0030 way: a bubble-phase handler on the selection directive's element that calls `preventDefault()` (`docs/3-ui/directives/core.md:199`). When focus is on the row's native checkbox, the `Shift+Space` handler must call `preventDefault()` so the browser does not toggle the checkbox a second time (browser behaviour unverified — check in the spec). Aspect 2.

<a id="d12"></a>
### [D12](#d12) — Selection announces bulk changes only; focus never moves (grill, 2026-11-30)

A single toggle is not announced: the screen reader already reads "checked" on the focused checkbox or "selected" on the focused row (`aria-selected`, [D2](#d2)). Only changes to rows that are not focused are announced: a range (`selectRange`, Shift-click, Shift+Arrow), select-all and Ctrl/Cmd+A. Default text, overridable and translatable by the product (ADR-0029 category 8): range → "{n} rows selected"; select-all / Ctrl+A → "All {n} rows selected"; select-all cleared → "All rows deselected". Delivered through the shared announcer ([D8](#d8)). No selection write moves focus (APG). Aspect 3.

<a id="d13"></a>
### [D13](#d13) — The remaining ADR-0029 categories and failure modes (grill, 2026-11-30)

Categories not covered above:
- Accessible names (3): consumer-owned; the library writes no label on either checkbox. Not applicable to the library beyond relations.
- Hidden and inert content (7): not applicable — selection hides nothing.
- Reduced motion (9): not applicable — selection animates nothing.
- Focus management (6): covered by [D12](#d12) (no move) and ADR-0030 (recovery when rows go away).

Failure modes:
- Anchor row removed, filtered out or collapsed under a tree parent: the anchor is cleared or ignored, and the next Shift-click is a plain toggle ([D9](#d9)).
- Rows from the last run removed: they are pruned from the remembered run like any selection (silent prune, as `onRowsRemoved` today).
- Server-paged or not-yet-loaded rows: a range covers only rows the table holds in display order; it never invents ids (consistent with state-layer [D1](#d1), every write names its ids).
- One `selectRange` call emits exactly one `selectionChanged` delta and honours `{ emitEvent }` like every other write.
- Multi-select off: `selectRange` acts as a plain select of `toId` ([D9](#d9)).

## Open

- [ ] Create the cross-cutting "table live announcer" issue ([D8](#d8)) — ask the user before creating it.
- [ ] Create a capability decisions log for selection (`docs/decisions/selection.md`) and add rows for [D5](#d5) and [D7](#d7).
