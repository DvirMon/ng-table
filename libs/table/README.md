<h1 align="center">
  <img src="https://raw.githubusercontent.com/DvirMon/ng-table/main/libs/table/assets/logo.svg" width="96" height="96" alt="" /><br />
  ng-signal-table
</h1>

<p align="center">
  <strong>Headless, signal-based data table engine for Angular.</strong><br />
  Your markup, your styles. Add sorting, filtering, grouping, trees, selection<br /> and row editing one function at a time.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/ng-signal-table"><img src="https://img.shields.io/npm/v/ng-signal-table?color=0D9488" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/ng-signal-table"><img src="https://img.shields.io/npm/dependency-version/ng-signal-table/peer/@angular/core?label=Angular&color=0D9488" alt="Supported Angular version" /></a>
  <a href="https://github.com/DvirMon/ng-table/actions/workflows/ci.yml"><img src="https://github.com/DvirMon/ng-table/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI status" /></a>
  <a href="https://github.com/DvirMon/ng-table/blob/main/libs/table/LICENSE"><img src="https://img.shields.io/npm/l/ng-signal-table?color=0D9488" alt="License" /></a>
</p>

<p align="center">
  <a href="https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/index.md">Guide</a>
  &nbsp;•&nbsp;
  <a href="https://github.com/DvirMon/ng-table/tree/main/libs/table/guide/examples">Examples</a>
  &nbsp;•&nbsp;
  <a href="https://github.com/DvirMon/ng-table/blob/main/libs/table/CHANGELOG.md">Changelog</a>
  &nbsp;•&nbsp;
  <a href="https://github.com/DvirMon/ng-table/issues">Issues</a>
</p>

<!-- Hero image, once captured at libs/table/assets/hero.png:
<p align="center">
  <img src="https://raw.githubusercontent.com/DvirMon/ng-table/main/libs/table/assets/hero.png" width="800" alt="A table of deals grouped by region and category, with some rows selected" />
</p>
-->

## Why ng-signal-table

- **Your markup stays yours.** Attribute directives go on the `<table>` or `<div>` elements you write. No wrapper components, no cell renderers, no theme to override.
- **Signals all the way.** The table reads your writable signal of rows directly. Visible rows, columns and feature state come back as signals too.
- **Opt in, one feature at a time.** Each `with*()` function adds one feature and its typed members. A table without `withSelection()` has no `toggle()` to call by mistake.
- **Rules next to columns.** Sort, filter, group and visibility rules share one typed path syntax, such as `contains(path.name)`.
- **Edits that can be undone.** Draft a row behind Save and Cancel, or write first and roll back when the server says no.
- **Grid semantics included.** The directives set grid roles, row and column positions, and handle arrow, Home, End and Page keys. Labels, `aria-sort` and `aria-selected` belong to your markup.

## Install

```sh
npm install ng-signal-table
```

| Peer dependency  | Version   | Needed for                   |
| ---------------- | --------- | ---------------------------- |
| `@angular/core`  | `^22.3.0` | everything                   |
| `rxjs`           | `^7.4.0`  | everything                   |
| `@angular/forms` | `^22.3.0` | `ng-signal-table/forms` only |

There are no providers to register and no stylesheet to import.

## Quick start

A complete component. Paste it in and render `<app-people />`.

<!-- prettier-ignore -->
```ts
import { Component, signal } from '@angular/core';
import { createColumns, createTable, NgpTableCellDirective, NgpTableDirective,
  NgpTableHeaderCellDirective, NgpTableRowDirective } from 'ng-signal-table';

@Component({
  selector: 'app-people',
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective, NgpTableHeaderCellDirective],
  template: `
    @let cols = table.renderColumns();
    <table [ngpTable]="table" aria-label="People">
      <thead><tr>
        @for (col of cols; track col.id) { <th [ngpTableHeaderCell]="$index">{{ col.label }}</th> }
      </tr></thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          <tr [ngpTableRow]="row">
            @for (col of cols; track col.id) { <td [ngpTableCell]="$index">{{ row.cells[col.id] }}</td> }
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class People {
  readonly data = signal([{ id: 1, name: 'Ada', age: 36 }, { id: 2, name: 'Grace', age: 45 }]);
  readonly columns = createColumns(this.data, (col) => [col('name', { label: 'Name' }), col('age', { label: 'Age' })]);
  readonly table = createTable(this.data, { trackBy: 'id', columns: this.columns });
}
```

Call `data.set(...)` or `data.update(...)` and the table follows. There is no second copy to sync.

## Add features

The same table, now sortable, filterable and selectable. Three more arguments to `createTable()`, and the store gains `toggleSort()`, `filters` and `toggle()`.

<!-- prettier-ignore -->
```ts
import { Component, signal } from '@angular/core';
import { contains, createColumns, createTable, NgpTableCellDirective, NgpTableDirective,
  NgpTableHeaderCellDirective, NgpTableRowDirective, withFiltering, withSelection, withSorting } from 'ng-signal-table';

@Component({
  selector: 'app-people',
  imports: [NgpTableDirective, NgpTableRowDirective, NgpTableCellDirective, NgpTableHeaderCellDirective],
  template: `
    @let name = table.filters.name().value;
    <input #search [value]="name()" (input)="name.set(search.value)" aria-label="Filter by name" />
    <p>{{ table.selectedRows().size }} selected</p>

    <table [ngpTable]="table" aria-label="People" aria-multiselectable="true">
      <thead><tr>
        @for (col of table.renderColumns(); track col.id) {
          @let sort = table.sortDirections().get(col.id);
          <th [ngpTableHeaderCell]="$index"
              [attr.aria-sort]="sort ? (sort === 'asc' ? 'ascending' : 'descending') : null">
            <button type="button" (click)="table.toggleSort(col.id)">{{ col.label }}</button>
          </th>
        }
      </tr></thead>
      <tbody>
        @for (row of table.renderRows(); track row.id) {
          @let selected = table.selectedRows().has(row.id);
          <tr [ngpTableRow]="row" [attr.aria-selected]="selected">
            <td [ngpTableCell]="0">
              <label>
                <input type="checkbox" [checked]="selected" (change)="table.toggle(row.id)" />
                {{ row.data?.name }}
              </label>
            </td>
            <td [ngpTableCell]="1">{{ row.data?.age }}</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class People {
  readonly data = signal([{ id: 1, name: 'Ada', age: 36 }, { id: 2, name: 'Grace', age: 45 }]);
  readonly columns = createColumns(this.data, (col) => [col('name', { label: 'Name' }), col('age', { label: 'Age' })]);
  readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: this.columns },
    withSorting(),
    withFiltering({ schema: (path) => ({ name: contains(path.name) }) }),
    withSelection(),
  );
}
```

## Features

Import each one from `ng-signal-table`. Every guide page below links a complete component.

| Feature          | Import                 | What you get                                                  | Guide                                                                                               |
| ---------------- | ---------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Sorting          | `withSorting()`        | Three-state sort, single or multi column, local or server     | [Sorting](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/sorting.md)                |
| Filtering        | `withFiltering()`      | Text, range, date and set filters as writable signals         | [Filtering](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/filtering.md)            |
| Selection        | `withSelection()`      | Single or multi row selection, per-row rules, "select all"    | [Selection](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/selection.md)            |
| Grouping         | `withGrouping()`       | Multi-level groups with your own totals                       | [Grouping](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/grouping.md)              |
| Tree rows        | `withTree()`           | Nested rows from flat data, lazy children, collapsible groups | [Tree rows](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/tree.md)                 |
| Detail panel     | `withExpansion()`      | Extra content under a row                                     | [Detail panel](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/detail-panel.md)      |
| Row editing      | `withRowEdit()`        | Draft, Save and Cancel, ready for Signal Forms                | [Row editing](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/row-edit.md)           |
| Optimistic edits | `withOptimistic()`     | Write first, then confirm or roll back per row                | [Optimistic updates](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/optimistic.md)  |
| Columns          | `createColumns()`      | Show, hide, reorder and annotate columns at run time          | [Columns](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/column-schema.md)          |
| Row rules        | `withRowSchema()`      | Hide or mark rows from their data                             | [Row rules](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/row-schema.md)           |
| Derived values   | `withComputed()`       | Your own computed signals on the table                        | [Derived values](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/computed-state.md)  |
| Your own         | `createTableFeature()` | New members and row transforms, such as paging                | [Custom features](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/custom-feature.md) |

Most features combine freely. The few that do not are in the [compatibility table](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/mistakes.md).

## More entry points

**`ng-signal-table/forms`** connects row editing to Angular Signal Forms. It is separate, so tables without forms never import `@angular/forms`.

```ts
import { NgpTableRowFieldDirective } from 'ng-signal-table/forms';
```

See the complete [row editing example](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/examples/row-edit.example.ts).

**`ng-signal-table/row-animation.css`** is an optional stylesheet that fades rows in and out. Import it in your global styles, then pass its two classes to Angular's `animate.enter` and `animate.leave`:

```css
@import 'ng-signal-table/row-animation.css';
```

The classes are `ngp-table-row--enter` and `ngp-table-row--leave`. To animate rows that change position, add `ngpTableRowMove` next to `ngpTable`; that needs no stylesheet. Both respect `prefers-reduced-motion`.

## Is it a good fit?

**Use it when** you have your own design system or markup, your app is built on signals, and you want table behavior without a table's look.

**Look elsewhere when** you need one of these today:

- **A finished look.** There are no built-in styles and no ready-made component.
- **Pagination.** It is not built in. The guide shows a basic client-side version as a [custom feature](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/custom-feature.md).
- **Virtual scrolling.** Every row and column you render is in the DOM.
- **Column pinning, column resizing, or drag and drop.**

Coming from TanStack Table? The API is different, and there is a [name-by-name map](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/mistakes.md).

## Using it with AI agents

The guide ships inside the package, so an agent reads docs that match your installed version.

1. **Point to the docs.** Add this note to your `CLAUDE.md` or `AGENTS.md`:

   ```md
   Tables use ng-signal-table. It is not TanStack Table.
   Before writing table code, read node_modules/ng-signal-table/docs/index.md.
   ```

2. **Add the skill.** Copy `node_modules/ng-signal-table/skills/build-ng-signal-table` into `.claude/skills/` or `.agents/skills/`. It walks an agent from requirements to a type-checked table.
3. **Or use MCP.** `ng-signal-table-mcp` is a local, read-only server over the same docs. It is a separate package with its own releases.

[Agent setup](https://github.com/DvirMon/ng-table/blob/main/libs/table/guide/agent-setup.md) has a fuller note and the commands for each step.

## Versioning

`ng-signal-table` is at `0.x`. Until `1.0`, **a minor release may contain breaking changes**. npm's default `^0.1.0` range stays within `0.1.x`, so you choose when to take the next minor. Breaking changes are listed in the [changelog](https://github.com/DvirMon/ng-table/blob/main/libs/table/CHANGELOG.md).

## Contributing

Bug reports and ideas are welcome in [issues](https://github.com/DvirMon/ng-table/issues). Working on the library itself? Start with the [architecture docs](https://github.com/DvirMon/ng-table/blob/main/libs/table/docs/README.md) and the [glossary](https://github.com/DvirMon/ng-table/blob/main/libs/table/CONTEXT.md).

## License

[MIT](https://github.com/DvirMon/ng-table/blob/main/libs/table/LICENSE). Not affiliated with ng-primitives.
