- No TanStack import left.
- `createTable` with `withSorting()` and `withFiltering({ schema })` as
  separate arguments, `contains` for the title, `renderRows()`.
- `aria-sort` is not required (the original has none).
- Likely mistake: keeping `getRowModel()` on the new table.
