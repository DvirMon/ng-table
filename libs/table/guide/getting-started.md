---
id: getting-started
title: Getting started
summary: Install, create a table, render it, and the members every table has.
keywords: [install, setup, createTable, columns, render, directives, first table]
symbols:
  [
    createTable,
    createColumns,
    NgpTableDirective,
    NgpTableRowDirective,
    NgpTableCellDirective,
    NgpTableHeaderCellDirective,
    NgpTableRowMoveDirective,
    insertRow,
    removeRow,
    patchRow,
    RenderRow,
    TableStore,
  ]
example: examples/minimal-table.example.ts
---

# Getting started

You give `createTable()` a signal of rows. It returns a store of signals.
Your template loops over the store and renders your own markup.

```sh
npm install ng-signal-table
```

Needs `@angular/core` and `rxjs`. `ng-signal-table/forms` also needs
`@angular/forms`.

Example: [minimal-table.example.ts](examples/minimal-table.example.ts)

## Three steps

1. Put rows in a writable signal: `signal<Row[]>([...])`.
2. Declare columns: `createColumns(data, (col) => [col('name')])`.
3. Create the table: `createTable(data, { trackBy: 'id', columns }, ...features)`.

Call `createTable()` in an injection context (a class field or constructor).
Elsewhere, pass `injector` in the config.

## Config

| Field      | Meaning                                                                   |
| ---------- | ------------------------------------------------------------------------- |
| `trackBy`  | Row id: a key of the row, or `(row) => string \| number`. Must be unique. |
| `columns`  | The result of `createColumns()`. Required.                                |
| `injector` | Only outside an injection context.                                        |

Config is read once. Only the data signal is reactive.

## Columns

`col(id, { label?, hidden?, accessor? })`. Without `accessor`, the value is
`row[id]`. Without `label`, the label is the id.

## Members on every table

| Member                                  | What it is                                  |
| --------------------------------------- | ------------------------------------------- |
| `renderRows()`                          | Rows to draw, in order, after all features. |
| `renderColumns()`                       | Visible columns in display order.           |
| `rows()`                                | Data rows after filter and sort.            |
| `value()` / `value.update(updater)`     | The data, and the way to write it.          |
| `columns()` / `columns.update(updater)` | All columns, and column writes.             |
| `totalRowCount()`                       | Used for `aria-rowcount`.                   |
| `trackBy(row)`, `indexById()`           | Row id, and id to data index.               |
| `rowStateOf(id)`                        | A row's `hidden()` and `meta(KEY)()`.       |
| `focus()` / `focus.moveTo(target)`      | Keyboard focus position.                    |

A render row has `id`, `kind` (`'row'` or `'group'`), `data` (`null` for
group rows), `depth`, `index`, `sourceIndex`, `parentId` and `cells`
(value per column id). `hidden()` and `meta(KEY)()` hold row rule results (see
[row-schema.md](row-schema.md)). Tree and grouping add `isExpanded`, `hasChildren`,
`groupKey` and `aggregates`.

## Writing rows

```ts
table.value.update(insertRow(row, { at: 0 }));
table.value.update(patchRow<Row>(id, { name: 'New' })); // the row type is needed
table.value.update(removeRow(id)); // or removeRow([id1, id2])
```

You can also write the data signal yourself, with a new array.

## Directives

Add each class you use to the component `imports`.

| Selector                                            | Input                | Purpose                             |
| --------------------------------------------------- | -------------------- | ----------------------------------- |
| `table[ngpTable]`, `div[ngpTable]`                  | the table store      | Grid role, keyboard navigation.     |
| `tr[ngpTableRow]`, `div[ngpTableRow]`               | a render row         | Row role and `aria-rowindex`.       |
| `td[ngpTableCell]`, `div[ngpTableCell]`             | 0-based column index | Cell role, focus stop.              |
| `th[ngpTableHeaderCell]`, `div[ngpTableHeaderCell]` | 0-based column index | Header role, focus stop.            |
| `table[ngpTableRowMove]` (with `ngpTable`)          | `flipTiming`         | Animates rows that change position. |

Sorting markup, checkboxes and styles are yours. There is no sort directive.

## Limits

- Give every drawn cell its own declared column, including action columns.
  A cell with an index outside `renderColumns()` gets no keyboard focus.
- Rows and columns are not virtualized.
