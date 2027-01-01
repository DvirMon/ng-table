---
id: mistakes
title: Common mistakes
summary: Wrong code, right code and why. Feature compatibility and TanStack names.
keywords: [error, mistake, troubleshooting, TanStack, migration, compatibility, conflict]
symbols:
  [
    createTable,
    createColumns,
    withSorting,
    withFiltering,
    withRowEdit,
    withOptimistic,
    withTree,
    withExpansion,
    withSelection,
    withRowSchema,
    selectable,
    expandable,
    hidden,
  ]
example: null
---

# Common mistakes

| Wrong                                                         | Right                                                  | Why                                                            |
| ------------------------------------------------------------- | ------------------------------------------------------ | -------------------------------------------------------------- |
| `useTable(...)`, `getRowModel()`                              | `createTable(...)`, `renderRows()`                     | This is not TanStack Table.                                    |
| `table.rows.length`                                           | `table.rows().length`                                  | State is signals.                                              |
| `createTable(rows, ...)` or a `computed`                      | `createTable(signal(rows), ...)`                       | Data must be writable.                                         |
| `columns: [{ id: 'name' }]`                                   | `columns: createColumns(data, (col) => [col('name')])` | `columns` is required, in this form.                           |
| `createTable()` in a click handler                            | Class field, or pass `injector`                        | Needs an injection context.                                    |
| `data().push(row)`                                            | `table.value.update(insertRow(row))`                   | Signals need a new array.                                      |
| `patchRow(id, { name })`                                      | `patchRow<Row>(id, { name })`                          | The row type is inferred from the patch. Same for `patchEdit`. |
| `(sortChange)="..."`                                          | `table.sortChanged.subscribe(...)`                     | Directives have no outputs.                                    |
| `effect(() => table.sortChanged)`                             | Subscribe                                              | It is an Observable.                                           |
| `createTable(d, c, [withSorting(), ...])`                     | `createTable(d, c, withSorting(), ...)`                | Features are separate arguments.                               |
| `withRowEdit(), withOptimistic()`                             | `withRowEdit()`                                        | Both add `editing`. It throws.                                 |
| `withExpansion()` to collapse groups                          | `withTree()`                                           | Expansion is for detail panels.                                |
| `<a ngpTableTreeToggle>`                                      | `<button type="button" ngpTableTreeToggle>`            | Selector matches buttons only.                                 |
| `<tr ngpTableTreeRow>`                                        | `<tr [ngpTableRow]="row" ngpTableTreeRow>`             | Alone it matches nothing, silently.                            |
| `[ngpTableCell]="column.id"`                                  | `[ngpTableCell]="$index"`                              | It takes the column index.                                     |
| `ngpTableSort`, `ngpTableColumn`, `withPagination`            | Your own button with `toggleSort`                      | These do not exist.                                            |
| `import { NgpTableRowFieldDirective } from 'ng-signal-table'` | `from 'ng-signal-table/forms'`                         | Separate entry point.                                          |
| `form(data)` with row edit                                    | `form(table.draft)`                                    | Otherwise typing changes data before Save.                     |
| `row.data.name`                                               | `row.data?.name`                                       | `data` is `null` on group rows.                                |
| `withFiltering()` then `table.filters`                        | Pass a `schema`                                        | No schema, no member.                                          |
| `schema: (p) => { contains(p.name); }`                        | `schema: (p) => ({ name: contains(p.name) })`          | Rules must be returned.                                        |
| `row.cells.name` in a template                                | `row.cells['name']`                                    | `cells` is an index type. Strict projects reject the dot.      |
| Directive used but not in `imports`                           | Add the class to `imports`                             | Standalone directives.                                         |

## Removed names

Older versions and older examples used these. They no longer exist.

| Removed                                 | Use                                                                  |
| --------------------------------------- | -------------------------------------------------------------------- |
| `visible(path.x, { when })`             | `hidden(path.x, { when })`. Reverse the condition.                   |
| `visibleAsync(...)`                     | `hiddenAsync(...)`. `onSuccess` and `onError` return `true` to hide. |
| `col(id, { visible: false })`           | `col(id, { hidden: true })`                                          |
| `column.visible`                        | `column.hidden`, reversed                                            |
| `toggleColumnVisibility(id)`            | `toggleColumnHidden(id)`                                             |
| `withSelection({ enableRowSelection })` | `withSelection({ schema })` with `selectable(p, { when })`           |
| `withTree({ isExpandable })`            | `withTree({ schema })` with `expandable(p, { when })`                |

## Row rules

| Wrong                                 | Right                                           | Why                                          |
| ------------------------------------- | ----------------------------------------------- | -------------------------------------------- |
| A `hidden` row rule and nothing else  | `@if (!row.hidden())` or CSS on `[data-hidden]` | The rule only marks. The row is still drawn. |
| `row.hidden`                          | `row.hidden()`                                  | It is a signal.                              |
| `row.meta(KEY)`                       | `row.meta(KEY)()`                               | `meta(KEY)` returns a signal.                |
| `expandable` inside `withRowSchema()` | In the `withTree()` or `withExpansion()` schema | It does nothing there.                       |

## Feature compatibility

| Feature          | Requires                            | Conflicts                                      |
| ---------------- | ----------------------------------- | ---------------------------------------------- |
| `withSorting`    | none                                | another feature that claims the `sort` stage   |
| `withFiltering`  | none                                | another feature that claims the `filter` stage |
| `withSelection`  | none                                | none                                           |
| `withRowSchema`  | none                                | none                                           |
| `withExpansion`  | none                                | none                                           |
| `withTree`       | none                                | another parent link or `tree` stage            |
| `withGrouping`   | `withTree()` only to collapse       | another feature that claims `group`            |
| `withRowEdit`    | none                                | `withOptimistic`                               |
| `withOptimistic` | none                                | `withRowEdit`                                  |
| `withComputed`   | features it reads, listed before it | repeated member names                          |

Using the same feature twice also conflicts, except `withRowSchema`. Any
repeated member name throws.

## TanStack Table names

| TanStack                                   | ng-signal-table                               |
| ------------------------------------------ | --------------------------------------------- |
| `createAngularTable` / `useTable`          | `createTable`                                 |
| `getRowId`                                 | `trackBy`                                     |
| column helper, `accessorKey`, `accessorFn` | `createColumns` with `col(id, { accessor })`  |
| `getCoreRowModel`                          | nothing to add                                |
| `getSortedRowModel`, `manualSorting`       | `withSorting({ manual })`                     |
| `getFilteredRowModel`, `filterFns`         | `withFiltering({ schema })`                   |
| `getGroupedRowModel`, `aggregationFn`      | `withGrouping`, `aggregate`                   |
| `getExpandedRowModel`, `getSubRows`        | `withTree({ parentId })` (flat data)          |
| `renderSubComponent`                       | `withExpansion`                               |
| `table.getRowModel().rows`                 | `table.renderRows()`                          |
| `getVisibleLeafColumns()`                  | `table.renderColumns()`                       |
| `row.original`, `row.getValue(id)`         | `row.data`, `row.cells[id]`                   |
| `row.getIsSelected()`                      | `table.selectedRows().has(row.id)`            |
| `column.toggleSorting()`                   | `table.toggleSort(id)`                        |
| `columnVisibility`, `columnOrder`          | `toggleColumnHidden`, `reorderColumns`        |
| `enableRowSelection`                       | `selectable`                                  |
| `getRowCanExpand`                          | `expandable`                                  |
| `flexRender`                               | your template                                 |
| `onSortingChange` and similar              | `sortChanged`, `selectionChanged`, `.changed` |
| pagination, pinning, resizing              | not provided                                  |
