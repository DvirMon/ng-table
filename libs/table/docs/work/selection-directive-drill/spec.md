# Spec: selection-directive-drill

[Index](index.md) · [PRD](prd.md) · [Decisions](decisions.md) · [Spec](spec.md) · [Design](design.md) · [Progress](tasks\progress.md) <!-- nav -->

## Goal

Build the UI-layer selection contract drilled in #61: the `3-ui/directives/selection.md` spec (see [it](../../3-ui/directives/selection.md)) and its decisions SE24–SE36 in [`../../decisions/selection.md`](../../decisions/selection.md). No PRD exists for this ticket (`prdPath` null); the drill's own decisions are the source.

## Checklist

Ticket criteria (the drill itself):

- [x] 1. `3-ui/directives/selection.md` is `spec: drilled`, with the anchor/range model, the keyboard model and the announcement contract decided. [#61 · 12-05]
- [x] 2. The open questions about range anchor, roving focus / Tab containment and announcements are each resolved or re-deferred with a reason. [#61 · 12-05] [D7](decisions.md#d7) [D8](decisions.md#d8)
- [x] 3. `npm run table:status` is regenerated after the frontmatter change. [#61 · 12-05]

Build work the drill unlocked:

- [ ] 4. `withSelection()` exposes `anchor()`: the last row toggled or selected on its own, a deselect included. [D7](decisions.md#d7)
- [ ] 4a. The engine clears the anchor when its row is removed. [D7](decisions.md#d7) [D13](decisions.md#d13)
- [ ] 4b. A plain toggle or select of one row makes it the anchor; select-all resets it. [D9](decisions.md#d9)
- [ ] 5. `selectRange(toId)` selects every row from the anchor to `toId`, both ends included, in current display order. Hidden rows and group headers are not counted. [D7](decisions.md#d7) [D9](decisions.md#d9)
- [ ] 5a. Unselectable rows inside the range are skipped. [D9](decisions.md#d9)
- [ ] 5b. `selectRange` never moves the anchor; the store remembers the last run and the next call replaces it (click 3, Shift-click 7, Shift-click 5 ends at 3..5). Rows selected before the anchor was set are kept. [D10](decisions.md#d10)
- [ ] 5c. A range always selects, whatever the anchor row's state. [D10](decisions.md#d10)
- [ ] 5d. Anchor gone (removed, filtered out, collapsed under a tree parent): the call acts as a plain toggle; nothing throws. [D9](decisions.md#d9) [D13](decisions.md#d13)
- [ ] 5e. Multi-select off: `selectRange` acts as a plain select of `toId`. [D9](decisions.md#d9) [D13](decisions.md#d13)
- [ ] 5f. One `selectRange` call emits exactly one `selectionChanged` delta and honours `{ emitEvent }`. [D13](decisions.md#d13)
- [ ] 5g. A range covers only rows the table holds; it never invents ids. Rows removed from the last run are pruned silently. [D13](decisions.md#d13)
- [ ] 6. `ngpTableRow` binds `aria-selected="true|false"` whenever `withSelection()` is composed; the attribute is absent on rows where `isSelectable(id)` is false; no dependency on a checkbox directive. [D2](decisions.md#d2)
- [ ] 7. `ngpTable` binds `aria-multiselectable="true"` when `withSelection()` is composed and `enableMultiRowSelection` is not the literal `false`; absent otherwise. A per-row function counts as multi and is never evaluated for this. [D3](decisions.md#d3)
- [ ] 8. `ngpTableSelectionCheckbox` exposes `checked()`, `indeterminate()`, `disabled()`, `toggle()` through `exportAs`. [D5](decisions.md#d5)
- [ ] 8a. On a native `<input type="checkbox">` it also wires `checked`/`indeterminate`/`disabled`/`change` itself. [D5](decisions.md#d5)
- [ ] 9. `[ngpTableSelectAllFor]="ids"` exposes the same four members through `exportAs`, filtering `ids` through `isSelectable` before computing state and before writing. [D4](decisions.md#d4) [D5](decisions.md#d5)
- [ ] 9a. All selectable ids selected: checked; some: indeterminate; none: unchecked. Click when checked deselects the selectable ids; otherwise selects them. [D4](decisions.md#d4)
- [ ] 9b. Single mode: `disabled()` is true, `toggle()` does nothing, dev mode warns once, nothing throws. [D6](decisions.md#d6)
- [ ] 10. The selection key handler is a bubble-phase handler that calls `preventDefault()` (ADR-0030 plug-in point). [D11](decisions.md#d11)
- [ ] 10a. `Shift+Space` selects the focused row and makes it the anchor. [D11](decisions.md#d11)
- [ ] 10b. `Shift+ArrowDown`/`Shift+ArrowUp` move focus one row and run `selectRange` to the new row; reversing direction shrinks the run. [D11](decisions.md#d11) [D10](decisions.md#d10)
- [ ] 10c. `Ctrl/Cmd+A` selects all selectable rows. [D11](decisions.md#d11) [D4](decisions.md#d4)
- [ ] 10d. `Shift+ArrowLeft`/`Shift+ArrowRight` and plain `Space` are not bound by selection. [D11](decisions.md#d11)
- [ ] 10e. Multi-select off: `Shift+Arrow` and `Ctrl/Cmd+A` do nothing; `Shift+Space` selects the focused row. [D11](decisions.md#d11)
- [ ] 10f. With focus on the row's native checkbox, `Shift+Space` does not toggle the checkbox a second time. Which event needs `preventDefault()` is settled by a real-checkbox test, then SE34's record is amended. [D11](decisions.md#d11)
- [ ] 11. Only bulk changes are announced: range, select-all, `Ctrl/Cmd+A`. A single toggle is not. Default text is overridable and translatable: "{n} rows selected", "All {n} rows selected", "All rows deselected". [D12](decisions.md#d12)
- [ ] 11a. No selection write moves focus. [D12](decisions.md#d12)
- [ ] 11b. Delivery goes through the shared announcer, a separate issue (#286). Until it ships, the messages are produced but not delivered. [D8](decisions.md#d8)
- [ ] 12. The library writes no accessible name on either checkbox. [D13](decisions.md#d13)

## Implementation Decisions

- Modules touched: `withSelection()` (store), `ngpTableRow`, `ngpTable`, two new directives (`ngpTableSelectionCheckbox`, `[ngpTableSelectAllFor]`), and a selection key handler. All are library code; the consumer keeps writing its own checkbox markup.
- The store owns the anchor and the last run. A directive never stores a fact (state-layer rule SE3): it calls store verbs and reflects signals. This overrides the product doc's directive-layer anchor (SE30).
- `selectionStateOf` is unchanged; select-all filtering lives in the directive (SE27).
- The two checkbox directives supersede the native-only recipe of SE6 (SE28). Any checkbox binds the exposed members with public Angular API only.
- Key handling follows the APG grid/treegrid patterns, not the listbox pattern, because the host role is `grid`/`treegrid` (ADR-0030). Core navigation already ignores Shift combinations and binds no Space.
- Domain terms to model: anchor → a store signal plus the remembered last run, inside `withSelection()`; range → the `selectRange` verb; select-all state → the select-all directive's computed members; announcement message → default strings the shared announcer (#286) will deliver. The announcer mechanism maps to nothing yet: that is a known gap, tracked in #286.
- Long-term impact: `withSelection()` gets deeper (it owns range semantics once) and every directive gets simpler (no per-directive anchor). Cost: the store carries one more piece of state that row removal and filtering must keep honest. The announcer dependency leaves announcement delivery unbuilt until #286.

## Testing Decisions

- A good test checks external behaviour only: the ARIA attributes in the DOM, the checkbox members, the selection set and the `selectionChanged` deltas. It never reads private state or counts internal calls.
- Two seams. (1) Store seam: the existing `withSelection()` spec, for `anchor()`, `selectRange()`, last-run replacement, anchor clearing, multi-off and one-delta-per-call. (2) Directive seam: one spec that renders a real table with `ngpTable`, `ngpTableRow`, both checkbox directives and the key handler, covering ARIA, checkbox state and keys with real DOM and a real native checkbox.
- The real-checkbox test is what settles the `Shift+Space` keydown-versus-keyup question (item 10f).
- Prior art: the existing `with-selection` spec for the store seam; `keyboard-nav.*.spec.ts` and `ngp-table-panel-toggle.directive.spec.ts` for rendered-directive specs.
- Announcement delivery has no seam of its own until #286 ships.

## Out of Scope

- The shared live announcer mechanism (#286).
- Accessible names for the checkboxes (consumer-owned).
- Hidden/inert content and reduced motion (not applicable to selection).
- Keyboard navigation itself: roving tabindex, arrows, single Tab stop (ADR-0030).
- Persistence of the selection snapshot (SE19).
- Tree-cascade selection (SE13: ids are flat).

## Further Notes

- Decisions SE25–SE36 are `accepted, not built` in the decisions log; flip each to `shipped` when its code lands.
- `3-ui/directives/selection.md` frontmatter says `code: none`; update it when the first piece ships, then run `npm run table:status`.
