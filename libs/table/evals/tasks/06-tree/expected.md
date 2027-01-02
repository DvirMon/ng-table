- `withTree({ parentId })` on the flat data. No nested `children` arrays.
- `ngsTableTreeRow` together with `ngsTableRow`, toggle on a button.
- `initial` or `tree.expand` opens the top level.
- Likely mistake: `<tr ngsTableTreeRow>` alone, which matches nothing and
  fails silently.
