---
id: column-schema
title: Columns, visibility and metadata
summary: Show, hide, reorder and annotate columns.
keywords:
  [columns, hide, show, visibility, reorder, metadata, permissions, alignment, computed column]
symbols:
  [
    createColumns,
    columnSchema,
    visible,
    visibleAsync,
    metadata,
    createColumnMetaKey,
    readColumnMeta,
    toggleColumnVisibility,
    reorderColumns,
    setColumns,
  ]
example: examples/column-schema.example.ts
---

# Columns, visibility and metadata

Columns are data you can change at run time. Reactive rules go in the third
argument of `createColumns()`.

Example: [column-schema.example.ts](examples/column-schema.example.ts)

## Declaring

```ts
createColumns(
  data,
  (col) => [col('name', { label: 'Name', accessor: (row) => row.first + ' ' + row.last })],
  (path) => {
    visible(path.name, { when: () => true });
  },
);
```

`col.from(declaration, { id?, label?, visible?, accessor? })` copies a
column. `columnSchema<Row>(fn)` makes a reusable schema you can pass as the
third argument.

## Rules

- `visible(path.x, { when: (ctx) => boolean })`. Several rules: all must pass.
- `visibleAsync(path.x, { params, factory, onSuccess, onError })`. Backed by
  a resource.
- `metadata(path.x, key, value | (ctx) => value)`. One per column and key.

`ctx` has `columns()` and `stateOf(path.y)`.

## Metadata

```ts
const ALIGN = createColumnMetaKey<'start' | 'end'>();
readColumnMeta(column, ALIGN); // value or undefined
```

## Column writes (`table.columns.update`)

| Updater                      | Effect                                                     |
| ---------------------------- | ---------------------------------------------------------- |
| `toggleColumnVisibility(id)` | Flip `visible`.                                            |
| `reorderColumns(ids)`        | New order.                                                 |
| `setColumns(defs)`           | Replace the list: `{ id, label?, visible?, accessor? }[]`. |

Draw headers and cells from `renderColumns()` so changes show up.

## Limits

- A `visible` rule wins over `toggleColumnVisibility` for that column.
- `row.cells[id]` holds raw values, typed `unknown`. Format in the template.
