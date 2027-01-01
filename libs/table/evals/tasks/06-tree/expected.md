- `withTree({ parentId })` on the flat data. No nested `children` arrays.
- `ngTableTreeRow` together with `ngTableRow`, toggle on a button.
- `initial` or `tree.expand` opens the top level.
- Likely mistake: `<tr ngTableTreeRow>` alone, which matches nothing and
  fails silently.
