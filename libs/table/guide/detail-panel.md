---
id: detail-panel
title: Detail panel
summary: Open extra content under a row with withExpansion.
keywords: [expand, expansion, detail row, accordion, panel, master detail]
symbols: [withExpansion, expandable, NgpTablePanelDirective, NgpTablePanelToggleDirective]
example: examples/detail-panel.example.ts
---

# Detail panel

`withExpansion()` tracks which rows have an open panel. It does not add
rows. You render the panel row. For nested data rows, use [tree.md](tree.md).

Example: [detail-panel.example.ts](examples/detail-panel.example.ts)

## Config

| Field     | Default | Meaning                                                |
| --------- | ------- | ------------------------------------------------------ |
| `initial` | `[]`    | Open ids at start.                                     |
| `multi`   | `true`  | `false` keeps one panel open. Accepts `() => boolean`. |
| `schema`  | none    | Row rules: `expandable`, below.                        |

## Which rows have a panel

```ts
withExpansion({
  schema: (p) => {
    expandable(p, { when: ({ value }) => value().note !== '' });
  },
});
```

- Several rules: all must be true.
- On a rejected row the toggle button is `disabled`, has
  `data-expandable="false"` and does nothing.
- `expand()` with no ids skips rejected rows. Ids you pass are not checked.

## Members added: `table.expansion`

| Member                     | Meaning                                      |
| -------------------------- | -------------------------------------------- |
| `expansion()`              | Set of open ids.                             |
| `expansion.everExpanded()` | Ids ever opened. Use to keep panels mounted. |
| `expansion.changed`        | RxJS Observable of `{ added, removed }`.     |
| `expansion.toggle(id)`     | Flip one.                                    |
| `expansion.expand(ids?)`   | Open. No ids: see below.                     |
| `expansion.collapse(ids?)` | Close. No ids: all.                          |
| `expansion.set(ids)`       | Replace the open set.                        |
| `expansion.release(ids?)`  | Drop closed ids from `everExpanded`.         |

With no ids, `expand()` opens every row in `rows()` that is not hidden and
that the `expandable` rules allow.

## Directives

- `button[ngpTablePanelToggle]`: inside an `ngpTableRow`. Toggles that row
  and sets `aria-expanded` and `aria-controls`.
- `[ngpTablePanel]="row.id"`: marks the panel. Sets an `id` and `inert`
  while closed. Escape closes it. Exported as `ngpTablePanel` with `close()`.

## Limits

- `inert` does not hide. Add `[hidden]` on your panel row, or use `@if`.
- Both directives need `withExpansion()`. They throw in dev mode without it.
- One panel per row id.
