- `withTree({ parentId })` on the flat data. No nested `children` arrays.
- `ngpTableTreeRow` together with `ngpTableRow`, toggle on a button.
- `initial` or `tree.expand` opens the top level.
- Likely mistake: `<tr ngpTableTreeRow>` alone, which matches nothing and
  fails silently.
