---
id: row-schema
title: Row rules
summary: Hide or mark rows with rules on the row data.
keywords:
  [hide rows, hidden row, row rules, row metadata, data attribute, conditional row style, archived]
symbols: [withRowSchema, hidden, metadata, createRowMetaKey, or, and, min, max, list]
example: examples/row-schema.example.ts
---

# Row rules

`withRowSchema()` declares rules about each row. It adds no members to the
table.

Example: [row-schema.example.ts](examples/row-schema.example.ts)

## Declaring

```ts
const PRIORITY = createRowMetaKey<string>({ attr: 'priority' });

withRowSchema((p) => {
  hidden(p, { when: ({ value }) => value().status === 'archived' });
  metadata(p, PRIORITY, ({ value }) => value().priority);
});
```

- `p` is the whole row. It has no field paths such as `p.name`.
- `value()` is the row data. A rule runs again when that data, or a signal the
  rule reads, changes.
- `hidden(p, { when })`. Several rules: any one hides the row.
- `metadata(p, key, value | (ctx) => value)`.
- A table may have several `withRowSchema()` features.

## Reading

| Read                               | Where                    |
| ---------------------------------- | ------------------------ |
| `row.hidden()`                     | A render row.            |
| `row.meta(KEY)()`                  | A render row.            |
| `table.rowStateOf(id).hidden()`    | By id, for any data row. |
| `table.rowStateOf(id).meta(KEY)()` | By id, for any data row. |

## What `hidden` does

It marks the row. It does **not** remove it. The row stays in `value()`,
`rows()` and `renderRows()`. Skip it in your template, or style it:

```html
@if (!row.hidden()) {
<tr [ngpTableRow]="row">
  ...
</tr>
}
```

`ngpTableRow` also sets `data-hidden`, so CSS can hide or dim the row.

The library skips a marked row in these places:

- arrow keys and the first Tab stop;
- `aria-rowcount`, for marked rows in `renderRows()`. Not when a feature
  changed `totalRowCount`;
- `selectAllIds`, unless you pass `includeHidden: true`;
- `expansion.expand()` and `tree.expand()` with no ids;
- `tree.state()`.

It does not change:

- sorting, filtering, grouping and aggregates;
- selection. A selected row stays selected, and `select(ids)` still adds it;
- `aria-rowindex`, which counts hidden rows too;
- children of a tree row. Each row needs its own rule;
- expand or collapse calls with ids you pass.

## Keys

`createRowMetaKey<T>()` makes a key. Create it once, outside the component,
and share it.

- Without a reducer, one rule may write the key. A second rule throws when the
  table is created. An unwritten key reads `undefined`.
- With a reducer, rules merge: `createRowMetaKey<boolean>(or())`. Reducers are
  `or`, `and`, `min`, `max` and `list`. With no writer, `or` reads `false`,
  `list` reads `[]`, the others `undefined`.
- `{ attr: 'priority' }` writes `data-priority` on the row. Only for string,
  number and boolean values. `true` writes an empty attribute. `false`,
  `null` and `undefined` write none.
- `attr` has no `data-` prefix. Names the library writes are refused, such as
  `hidden`, `depth` or `expandable`. Two keys on one table cannot share one.

## Limits

- A rule that throws is left out, and is reported with `console.error`.
- Group rows skip rules. They read the defaults.
- To limit selection or opening, use `selectable` in
  [selection.md](selection.md) and `expandable` in [tree.md](tree.md) or
  [detail-panel.md](detail-panel.md).
- To hide columns, see [column-schema.md](column-schema.md).
