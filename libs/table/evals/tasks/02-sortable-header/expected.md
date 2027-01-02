- `withSorting()`, a real button in each header calling `toggleSort`.
- `aria-sort` on the header cell, from `sortDirections()` or `sorting()`.
- There is no sort directive. Likely mistake: inventing `ngsTableSort`.
  Angular ignores an unknown attribute, so typecheck stays green.
