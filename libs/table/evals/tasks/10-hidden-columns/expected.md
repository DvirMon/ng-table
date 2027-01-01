- Visibility lives in the table: `toggleColumnVisibility` (or `setColumns`),
  and a `visible` rule or column write for the admin case.
- Headers and cells loop over `renderColumns()` with `$index`.
- Likely mistake: own signal of hidden columns, `@if` in the template and
  fixed cell indexes, which breaks keyboard focus.
