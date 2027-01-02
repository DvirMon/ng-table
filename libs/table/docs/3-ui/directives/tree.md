---
title: UI Layer — Tree (ngsTableTreeRow, ngsTableTreeToggle)
type: architecture
version: 0.1
date: 2026-09-30
capability: tree
spec: drilled
code: shipped
audience: developers
---

# UI Layer — Tree (`ngsTableTreeRow`, `ngsTableTreeToggle`)

**State-layer contract: [`1-state/features/tree.md`](../../1-state/features/tree.md).
Decision history: [`decisions/tree.md`](../../decisions/tree.md).**

Two primitive directives: state goes out as `data-*` hooks, no
stylesheet ships, no library text. `withTree()` owns the open set;
these directives reflect it and toggle it.

```html
<tr [ngsTableRow]="row" ngsTableTreeRow>
  <td>
    <button ngsTableTreeToggle [attr.aria-label]="'Children of ' + row.data.name">▸</button>
    {{ row.data.name }}
  </td>
</tr>
```

With `withTree()` composed the host is `role="treegrid"`. Rows and
cells are both keyboard stops. The row carries `aria-level` and
`aria-expanded`; the toggle button carries neither (TR51).
A group header is the exception: `aria-expanded` sits on its full-width `ngsTableCell`, not the row, because focus is on the cell (APG allows either, never both).

## `ngsTableTreeRow`

Selector: `tr[ngsTableRow][ngsTableTreeRow]`,
`div[ngsTableRow][ngsTableTreeRow]`. Reads the row from
`NGS_TABLE_ROW`; no inputs.

ARIA, set on the row:

| Attribute       | Value                                                                 |
| --------------- | --------------------------------------------------------------------- |
| `aria-level`    | `depth + 1`, on every tree row                                        |
| `aria-expanded` | `"true"` / `"false"` on an expandable non-group row; absent on a leaf or group row |

Presence-only hooks (ADR-0026 rule 1) — `""` when true, absent
otherwise:

| Attribute          | From                                                   | Meaning                                                         |
| ------------------ | ------------------------------------------------------ | --------------------------------------------------------------- |
| `data-expandable`  | `RenderRow.hasChildren` (overridden by an `expandable` rule) | the row can open — a lazy parent with no loaded children counts |
| `data-expanded`    | `RenderRow.isExpanded`                                 | the row is open                                                 |
| `data-context-row` | `RenderRow.isContextRow`                               | the row is kept only as an ancestor of a filter match           |

Named `data-expandable`, not `data-has-children`: the hook names
what CSS keys on, not the field.

### Keyboard

Row focus is part of the treegrid arrow order; the full map is in
[`core.md`](core.md#grid-navigation). The directive handles three
keys, only when the row element itself is the event target. Keys from
a cell or widget inside the row are left alone. Each handled key calls
`preventDefault()`, so core navigation skips it.

| Key     | Collapsed expandable row | Expanded row                                   | Leaf row                           |
| ------- | ------------------------ | ---------------------------------------------- | ---------------------------------- |
| →       | expands                  | enters the row's first cell (core)             | enters the row's first cell (core) |
| ←       | goes to the parent (core) | collapses                                      | goes to the parent (core)          |
| `Enter` | expands                  | collapses                                      | nothing                            |

- A top-level row has no parent, so ← on it stays put.
- The parent is the nearest earlier row with a smaller `depth`.
- Under `dir="rtl"` → and ← swap: ← expands, → collapses.
- Tab on a focused row walks the operable widgets in its cells, then
  leaves the grid (see [`core.md`](core.md#widgets-in-cells)).

## `ngsTableTreeToggle`

Selector: `button[ngsTableTreeToggle]` only. Pointer-only: a click
toggles, and there are no keyboard handlers, no host-type branching
and no nesting guard. The button is always `type="button"`, even over
a template `type`.

- **Identity.** Row from the ancestor row directive's token
  (`NGS_TABLE_ROW`), table from the table directive's token
  (`NGS_TABLE_STORE`). No inputs.
- **Activation.** A click calls `table.tree.toggle(row.id)`, then
  moves the table's focus to that row and focuses the row element. It
  never calls `preventDefault()` or `stopPropagation()`, so other
  row listeners still receive the click.
- **Out of the keyboard and screen-reader path.** Always
  `tabindex="-1"` and `aria-hidden="true"`. It has no `aria-expanded`;
  the row owns that state. `data-expanded` follows the row's
  `isExpanded`.
- **Non-expandable row.** The toggle also sets `disabled` and
  presence `data-disabled`. It stays in the DOM so its width is kept
  and leaf labels align with parent labels. Hiding it visually is
  consumer CSS; the consumer may also `@if` it away.
- **Accessible name.** Consumer-owned — the library ships no text.
  Name it with `aria-label`, `aria-labelledby` or text content.
- **No `ngsTableTreeRow` needed.** The toggle reads its row from
  `NGS_TABLE_ROW` and works without the tree-row directive on the
  `<tr>`.

## Attribute ownership

No attribute is bound by two directives on one element:

| Directive                      | Element | Binds                                                                                          |
| ------------------------------ | ------- | ---------------------------------------------------------------------------------------------- |
| `ngsTableRow`                  | row     | `role`, `data-row-kind`, `data-depth`, `aria-rowindex`, `--ngs-table-row-depth`                |
| `ngsTableTreeRow`              | row     | `aria-level`, `aria-expanded`, `data-expandable`, `data-expanded`, `data-context-row`          |
| Shared trigger core (internal) | button  | `type`, `data-expanded`                                                                        |
| `ngsTableTreeToggle`           | button  | `tabindex`, `aria-hidden`, `disabled`, `data-disabled`                                         |

## Toggle-only is the default

The button is the pointer trigger. A `<tr>` host is not supported for
the toggle directive. The keyboard trigger is the focused row itself
(→, ←, `Enter`).

### Whole-row click

A whole-row mouse trigger is consumer markup — a `(click)` on the
`<tr>`:

```html
<tr [ngsTableRow]="row" ngsTableTreeRow (click)="table.tree.toggle(row.id)">
  <td>
    <button ngsTableTreeToggle [attr.aria-label]="'Children of ' + row.data.name">▸</button>
    {{ row.data.name }}
  </td>
</tr>
```

The button's click bubbles to the row, so a click on it toggles
twice and ends where it started — skip it in the row handler (for
example, ignore events whose target is inside the button).

## Group headers

Collapsible grouping (`withGrouping()` + `withTree()`) uses the same
pair. A group collapses through `table.tree.toggle(groupId)`, and
flattening stamps `hasChildren` / `isExpanded` on group rows, so the
toggle still expands and collapses a group header. A click does not
move focus. A group header is an arrow stop (its full-width cell);
with that cell focused in a treegrid, → expands and ← collapses the
group (swapped under RTL) and Enter toggles it, handled by
`ngsTableCell`. Space does nothing. In a plain `grid` the keys
leave the group as it is.

```html
<tr [ngsTableRow]="row" ngsTableTreeRow>
  <td>
    <button ngsTableTreeToggle [attr.aria-label]="'Group ' + row.groupKey">▸</button>
    {{ row.groupKey }}
  </td>
</tr>
```

## Styling recipe

No stylesheet ships. The styling surface is the hooks above plus
core's `--ngs-table-row-depth`. `--ngs-table-row-depth` is bound by
core `ngsTableRow` from the row's `depth` (#182) and inherits into
cells and buttons.

```css
/* Indent the toggle itself off the inherited depth. */
[ngsTableTreeToggle] {
  margin-inline-start: calc(var(--ngs-table-row-depth, 0) * 1.25rem);
  transition: rotate 150ms ease;
}

/* Rotate the chevron when open. */
[ngsTableTreeToggle][data-expanded] {
  rotate: 90deg;
}

/* Keep a leaf toggle's width so labels align. */
[ngsTableTreeToggle][data-disabled] {
  visibility: hidden;
}

/* Dim ancestors kept only for a filter match. */
[ngsTableTreeRow][data-context-row] {
  opacity: 0.6;
}

@media (prefers-reduced-motion: reduce) {
  [ngsTableTreeToggle] {
    transition: none;
  }
}
```

## Dev checks

All run under `ngDevMode` only and are stripped in production.

- **Missing `withTree()`** — a wiring error (ADR-0014). On first
  render, a toggle on a table with no `tree` member throws, naming
  `ngsTableTreeToggle` and `withTree()`. In production the toggle is
  inert.

A missing `ngsTableTreeRow` on the `<tr>` is not an error.

## Out of scope

- Group-header and detail-panel stops in the arrow order.
- A shipped stylesheet or default look.
- Library-provided toggle text.
- A per-row "loading children" affordance for lazy parents —
  open in [`1-state/features/tree.md`](../../1-state/features/tree.md).
- Detail panels — see [`expansion.md`](expansion.md).
