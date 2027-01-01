---
id: tree
title: Tree rows
summary: Nested rows from flat data with a parentId function.
keywords: [tree, treegrid, nested, children, hierarchy, sub rows, collapse, lazy]
symbols: [withTree, NgpTableTreeRowDirective, NgpTableTreeToggleDirective, removeRow]
example: examples/tree.example.ts
---

# Tree rows

Data stays a flat array. `withTree({ parentId })` nests it. Children share
the parent's columns. The grid becomes a `treegrid`.

Example: [tree.example.ts](examples/tree.example.ts)

## Config

| Field              | Meaning                                                                             |
| ------------------ | ----------------------------------------------------------------------------------- |
| `parentId`         | `(row) => id \| null \| undefined`. Omit for collapse state only (used for groups). |
| `initial`          | Open ids at start. Default: all closed.                                             |
| `isExpandable`     | `(row) => boolean`. Replaces the default "has children" check.                      |
| `revealContextRow` | `(row) => boolean`. Open a parent kept by a filter. Default `true`.                 |

## Members added: `table.tree`

| Member                                        | Meaning                                             |
| --------------------------------------------- | --------------------------------------------------- |
| `tree()`                                      | Set of open ids.                                    |
| `tree.toggle(id)`, `tree.set(ids)`            | Write the open set.                                 |
| `tree.expand(ids?, { includeHidden })`        | No ids: all expandable rows.                        |
| `tree.collapse(ids?)`                         | No ids: all.                                        |
| `tree.state()`                                | `'all'`, `'some'` or `'none'`.                      |
| `tree.parentOf(id)`, `tree.descendantsOf(id)` | Read the structure.                                 |
| `tree.contextRowIds()`                        | Parents kept only because a child matched a filter. |
| `tree.changed`                                | RxJS Observable of `{ added, removed }`.            |

## Directives

- `tr[ngpTableRow][ngpTableTreeRow]`: `aria-level`, `aria-expanded`, arrow
  and Enter keys. Sets `data-expanded`, `data-expandable`, `data-context-row`.
- `button[ngpTableTreeToggle]`: mouse toggle inside a row. Disabled on leaf
  rows. Hidden from assistive technology, because the row is the control.

Indent with the CSS variable `--ngp-table-row-depth`.

## Lazy children

`isExpandable` replaces the "has children" check, so return true for parents
whose children are already loaded too. `(row) => !row.loaded` would remove the
toggle after loading. Use a field that says the row can have children, such as
`(row) => row.isFolder`.

Set `isExpandable`, subscribe to `tree.changed`, then insert the children
with `table.value.update(insertRow(children))`.

## Limits

- Missing parent, self parent or cycle: the row shows as a root.
- Delete a subtree yourself: `removeRow([id, ...table.tree.descendantsOf(id)])`.
