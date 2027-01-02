---
title: UI Layer — Selection (ngsTableSelectionCheckbox, ngsTableSelectAllFor)
type: architecture
version: 1.0
date: 2026-12-05
capability: selection
spec: drilled
code: none
audience: developers
---

# UI Layer — Selection

Two checkbox directives, plus selection's share of the row, host and keyboard contract. `withSelection()` owns all state; these own the accessibility: `aria-selected`, `aria-multiselectable`, checkbox state, range keys, announcements. The consumer keeps writing its own checkbox markup.

Decisions: [`../../decisions/selection.md`](../../decisions/selection.md) SE24–SE36. Rationale: the #61 work folder (`../../work/selection-directive-drill/decisions.md`, D1–D13). Range-select evidence: `../../work/selection-directive-drill/discovery/range-selection-conventions.md`. Keyboard navigation itself (roving tabindex, arrows, single Tab stop) is ADR-0030, not decided here.

| Piece                          | Host                           | Owns                                                                      |
| ------------------------------ | ------------------------------ | ------------------------------------------------------------------------- |
| `ngsTableRow` (existing)       | each row                       | `aria-selected="true\|false"` (D2)                                        |
| `ngsTable` (existing)          | the table host                 | `aria-multiselectable` (D3)                                               |
| `ngsTableSelectionCheckbox`    | the row's checkbox             | `checked()`, `indeterminate()`, `disabled()`, `toggle()` for one row (D5) |
| `[ngsTableSelectAllFor]="ids"` | the header's checkbox          | the same four members for an id set (D4, D5)                              |
| selection key handler          | the selection directive's host | Shift+Space, Shift+Arrow, Ctrl/Cmd+A (D11)                                |

## Store verbs this spec needs

`withSelection()` gains two members (D7, D10). The directives never hold the anchor or the last run; they only call the store.

- `anchor(): RowId | null`: the last row toggled or selected on its own, including a deselect. The engine clears it when its row is removed.
- `selectRange(toId)`: selects every row from the anchor to `toId`, both ends included. It never moves the anchor. The store remembers the last run and replaces it on the next call, so a range grows and shrinks from a fixed anchor.

Code (a toolbar button, a test) can call `selectRange` with no directive present.

---

## Row and host attributes

### `aria-selected` on the row (D2)

`ngsTableRow` binds `aria-selected="true|false"` whenever `withSelection()` is composed. The attribute is absent on rows where `isSelectable(id)` is false (the `selectable` rule, written in `withSelection({ schema })`). It does not depend on either checkbox directive: a table selected by row click alone still gets it.

### `aria-multiselectable` on the host (D3)

`ngsTable` binds `aria-multiselectable="true"` whenever `withSelection()` is composed and `enableMultiRowSelection` is anything but the literal `false`. A per-row function counts as multi. The function is never evaluated to decide the attribute, so it never flips at runtime. Absent when `enableMultiRowSelection: false`.

---

## Checkbox directives (D5)

`ngsTableSelectionCheckbox` (one row) and `[ngsTableSelectAllFor]` (an id set) both ship. Each exposes `checked()`, `indeterminate()`, `disabled()` and `toggle()` through `exportAs` (`ngsTableSelectionCheckbox`, `ngsTableSelectAll`).

```html
<input type="checkbox" ngsTableSelectionCheckbox aria-label="Select {{ row.data.name }}" />

<!-- a design-system or Material checkbox: bind the exposed state -->
<my-checkbox
  ngsTableSelectionCheckbox
  #sel="ngsTableSelectionCheckbox"
  [checked]="sel.checked()"
  [disabled]="sel.disabled()"
  (change)="sel.toggle()"
/>
```

- **Any checkbox binds those four members** in the template, with public Angular API only. A design-system component, Material, PrimeNG and `model()`-only components all work.
- **On a native `<input type="checkbox">`** the directive also binds `checked`, `indeterminate`, `disabled` and `change` itself, so it needs zero bindings. That is a convenience, not the contract.
- **Row id from DI**, via the enclosing row directive — never an input.
- **No `NG_VALUE_ACCESSOR`** auto-wiring: it misses `model()`-only components and has no `indeterminate`.
- This replaces the state layer's native-only checkbox plus hand-written directive recipe.

### Select-all (D4, D6)

`[ngsTableSelectAllFor]="ids"` filters `ids` through `isSelectable` before it computes state and before it writes.

| Selectable ids selected | `checked` | `indeterminate` |
| ----------------------- | --------- | --------------- |
| all                     | true      | false           |
| some                    | false     | true            |
| none                    | false     | false           |

`toggle()` when checked → `deselect(selectable)`; otherwise → `select(selectable)`. `selectionStateOf` is unchanged; the filtering lives in the directive.

In single mode (`enableMultiRowSelection: false`) the consumer normally renders no select-all (ADR-0026). If they do: `disabled() === true`, `toggle()` does nothing (so `select()` never throws), and dev mode warns once. No throw at construction.

---

## Range selection (D9, D10)

Where every surveyed source agrees:

- A range is every row from the anchor to the target, both ends included. Rows outside it keep their state.
- "Between" is current display order (after sort and filter). Rows a `hidden` rule marks, and group headers, are not counted.
- Unselectable rows inside the range are skipped.
- A plain click or checkbox toggle that selects a row makes it the anchor. Select-all resets the anchor.
- The anchor is a row id, never an index.
- Anchor row removed, filtered out or collapsed under a tree parent: the anchor is cleared or ignored, and the next Shift-click is a plain toggle. Nothing throws.
- Multi-select off: Shift-click is a plain click, and `selectRange` acts as a plain select of `toId`.

**Fixed anchor.** Consecutive Shift-clicks re-run from the same anchor and replace the previous run: click 3 → Shift-click 7 → Shift-click 5 ends at {3..5}. Rows selected before the anchor was set (say 10 and 12) are kept. A range always selects, whatever the anchor row's state.

---

## Keys (D11)

The host role is `grid`/`treegrid` (ADR-0030), so the APG grid and treegrid patterns govern, not the listbox pattern.

| Key                           | Does                                                                         |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `Shift+Space`                 | selects the row holding focus; it becomes the anchor                         |
| `Shift+ArrowDown` / `ArrowUp` | moves focus one row, then runs `selectRange` to it; reversing shrinks it     |
| `Ctrl/Cmd+A`                  | selects all selectable rows                                                  |
| `Shift+ArrowLeft` / `Right`   | not bound                                                                    |
| `Space` alone                 | the native checkbox's; core nav binds no Space                               |

Multi-select off: `Shift+Arrow` and `Ctrl/Cmd+A` do nothing; `Shift+Space` selects the focused row.

Keys plug in the ADR-0030 way: a bubble-phase handler on the selection directive's element that calls `preventDefault()` (`core.md`). When focus is on the row's native checkbox, the `Shift+Space` handler must call `preventDefault()` so the browser does not toggle the checkbox a second time.

---

## Announcements and focus (D8, D12)

A single toggle is **not** announced: the screen reader already reads "checked" on the focused checkbox or "selected" on the focused row. Only changes to rows that are not focused are announced:

| Write                                     | Default text                    |
| ----------------------------------------- | ------------------------------- |
| range (`selectRange`, Shift-click, arrow) | "{n} rows selected"             |
| select-all, `Ctrl/Cmd+A`                  | "All {n} rows selected"         |
| select-all cleared                        | "All rows deselected"           |

The text is overridable and translatable by the product (ADR-0029 category 8). Delivery goes through the shared table announcer, which is its own cross-cutting issue (`../cross-cutting/accessibility.md`); this spec defines the messages only. **No selection write moves focus** (APG).

---

## A11y contract (ADR-0029 categories)

| #   | Category                         | Here                                                                                     |
| --- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| 1   | Semantics and roles              | row and host roles from ADR-0030; the checkbox is the consumer's own element             |
| 2   | States and properties            | `aria-selected` on the row (D2), `aria-multiselectable` on the host (D3)                 |
| 3   | Accessible names                 | consumer-owned; the library writes no label on either checkbox                           |
| 4   | Keyboard operation of triggers   | native checkbox: Space; `Shift+Space` selects the row (D11)                              |
| 5   | Keyboard navigation between rows | not here — ADR-0030; selection only plugs keys in                                        |
| 6   | Focus management                 | no selection write moves focus (D12); recovery when rows go away is ADR-0030             |
| 7   | Hidden and inert content         | not applicable — selection hides nothing; it ignores rows a `hidden` rule marks (select-all, range) |
| 8   | Live announcements               | bulk changes only (D12), through the shared announcer (D8)                               |
| 9   | Reduced motion                   | not applicable — selection animates nothing                                              |

---

## Failure modes (D13)

- **Rows from the last run removed:** pruned from the remembered run like any selection (silent prune, as `onRowsRemoved` does today).
- **Server-paged or not-yet-loaded rows:** a range covers only rows the table holds in display order. It never invents ids.
- **Events:** one `selectRange` call emits exactly one `selectionChanged` delta and honours `{ emitEvent }` like every other write.

---

## Rejected alternatives

**Anchor held by the directive layer** (the product doc's OQ-5 recommendation). Breaks "a directive never stores a fact" (state-layer D3), goes stale on row removal, and gives programmatic code no range. The anchor lives in the store (D7), consistent with ADR-0030 holding the focused position there.

**Anchor tracked by the consumer.** Already rejected in the selection-stories gap analysis: it ships the pattern the directive replaces.

**Moving anchor, range takes the clicked checkbox's state** (TanStack, MUI). Runs never shrink, and `Shift+Arrow` would need a different rule from the mouse (D10).

**Native-only checkbox plus a hand-written directive recipe** (state-layer D6). One-off code per design system, and nothing warns when it is missing (D5).

**`NG_VALUE_ACCESSOR` auto-wiring.** Misses `model()`-only components and has no `indeterminate` (D5).

**Designing the live announcer here.** A table-wide mechanism shaped by one feature; selection states its messages and nothing more (D8).

**Listbox key pattern.** The host is a grid or treegrid, so the APG grid and treegrid patterns apply (D11).

## Open

- The shared table announcer is its own issue ([#286](https://github.com/DvirMon/ng-table/issues/286)); this spec depends on it for delivery only.
- `withSelection()` has no `anchor()` or `selectRange` yet; they are state-layer work this spec requires.
- Browser behaviour of `Shift+Space` on a focused native checkbox is unverified; confirm before shipping the handler.
