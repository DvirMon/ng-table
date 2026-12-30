---
title: State Layer Reference — withVirtualScroll()
type: architecture
version: 0.1
date: 2026-07-31
capability: virtual-scroll
spec: drafted
code: none
audience: developers
parent: ../architecture.md
---

# withVirtualScroll()

## Executive Summary

Windowed rendering over `renderRows()`. Decoupled from `withGrouping()`/`withExpansion()` by design — it operates purely on the already-flattened, collapse-resolved `renderRows: Signal<RenderRow<TRow>[]>` (see `with-grouping.md`, "Render Layer").

**Requirement — must support detail panels** (`0-product/expansion.md` OQ-exp-8 part 4, E12/E42,
2026-10-01). A `withExpansion()` detail panel is consumer markup, not a `renderRows()` entry (E12,
ADR-0012), and has variable height. The design must support either variable-height items or a panel
that takes a slot in the virtual list without being a render row; a fixed `itemSize` over
`renderRows()` alone cannot size or unmount a panel.

## State Shape (sketch — not locked)

```ts
interface VirtualScrollState {
  visibleRange: { start: number; end: number };
}
```

## Behavior (sketch)

- Reads `renderRows().length` for total extent — never `rows()` directly, so grouping/collapse changes automatically reflow the window without this feature needing to know why the length changed.
- `estimatedRowHeight` config seeds initial range math; per-row measured height can refine it once rendered (open question below).
- `scrollToIndex(i)` operates against `renderRows()` indices — a group header and a leaf row are equally addressable positions.

## Focus contract

Fixed by the keyboard model ([ADR-0030](../../adr/0030-table-wide-keyboard-model.md); decisions
K13 and K13b). `withVirtualScroll()` is not built; its design must meet this.

**Position.** `table.focus()` returns a `FocusTarget` or `null`. It holds ids, never an element, so
it survives a row being unmounted:

| `area`   | Addresses                                                   | Row the window must keep |
| -------- | ----------------------------------------------------------- | ------------------------ |
| `header` | `columnId`                                                  | none                     |
| `body`   | `rowId` + `columnId` (`null`: row focus or a group header)  | `rowId`                  |
| `panel`  | `rowId`                                                     | `rowId`, with its panel  |

**Render order.** `table.renderRows()` is the source of truth for row order and
`table.renderColumns()` for column order. Navigation computes the next target from them, never from
DOM siblings. "Rendered" in `table.focus.moveTo()` means present in these lists, not mounted in the
window, so an off-window row is a valid target.

**Keep mounted.** `withVirtualScroll()` reads `table.focus()` and renders that row in addition to the
window, wherever the user scrolls (mouse wheel, scrollbar). DOM focus never falls to `<body>`, and
the next arrow key continues from that row and scrolls back to it.

**Scroll, then focus.** When the directive moves DOM focus to a row outside the window, it first
asks for a scroll with `scrollToIndex(i)`, where `i` is the row's index in `renderRows()`, and calls
`.focus()` after the render that mounts it. This covers arrow and Page keys, `moveTo(…, {
focusElement: true })`, and a focused row that moves on sort or live update (K9c). When focus is
outside the grid and no `focusElement` was asked, nothing scrolls (K9d).

## Methods (sketch)

| Method                         | Description                                             |
| ------------------------------ | ------------------------------------------------------- |
| `scrollToIndex(index: number)` | Scroll the viewport so `renderRows()[index]` is visible |

## Compile-Time Dependencies

None. Reads only `renderRows()`, which is always present on the core store (see `with-grouping.md`) — composes with or without `withGrouping()`/`withExpansion()` in the same `createTable()` call. Detail panels are not `renderRows()` entries — see the panel requirement above (OQ-exp-8 / E12).

## Open Questions

- [ ] Fixed vs. dynamic/measured row height — AG Grid starts with `rowHeightEstimated: true` and refines on measure; not yet decided whether we need that two-pass approach or can require a fixed `estimatedRowHeight`.
- [ ] Overscan/buffer config shape (`overscan?: number`, rows or pixels?) not yet decided.
- [ ] Interaction with `depth`-based indentation (does virtualization need to account for variable-width group-header rows differently from leaf rows)?
- [ ] Not yet drilled in an interview session — this file is a placeholder capturing the render-layer contract it depends on, per the 2026-07-31 grouping/expansion research session.

## Competitive position

**Verdict: not assessed** — the audit was deliberately scoped to the state layer, and the competitors' virtualization is a rendering concern, so it produced no findings here; the silence is that scoping decision, not an oversight.

Full reasoning: [gap-analysis.md](../work/meta/archive/state-feature-competitive-audit/gap-analysis.md).
