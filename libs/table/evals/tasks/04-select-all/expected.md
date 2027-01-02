- `withSelection({ schema })` with `selectable(p, { when })`.
- Header checkbox is checked / indeterminate, computed over selectable ids
  only, otherwise it stays mixed forever.
- Likely mistake: passing `selectAllIds(table)` unfiltered to
  `selectionStateOf`.
- Static limit: the grader checks that admin ids are filtered out, not that
  the filtered list is the one used.
