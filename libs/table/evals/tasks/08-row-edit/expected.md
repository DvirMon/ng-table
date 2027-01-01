- `withRowEdit()` alone (it already includes the optimistic members).
- `form(table.draft)`, so typing does not change data before Save.
- Save writes the draft values, then `endEdit` AND `releaseEdit`. With only
  `endEdit` the row stays in `pending()`.
- Cancel uses `revertEdit` or `clearEdit`.
