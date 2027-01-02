# Row schema — planning decisions (task split)

Settles the open questions in the step test plans. Product decisions stay in
`docs/discovery/row-schema-decisions.md` (D1–D23).

| # | Step | Decision | Status |
|---|---|---|---|
| P1 | 2 | One new slot holds a list of `{ key, rule }` entries. `hidden` is a built-in key of the same kind as custom keys; the row also exposes `row.hidden()` as a shortcut. | user |
| P2 | 1, 3 | `hidden` and `metadata` are one exported function each, overloaded on the handle kind (column or row). Handles get distinct brands. Chosen as the simplest way to keep D18's one word. | agent (user delegated) |
| P3 | 3 | `withRowSchema` infers the row type from the store (`RowOf<In>`); no explicit generic at the call site. The D19 sketch `withRowSchema<Order>` was shorthand. | user |
| P4 | 2 | A key made without a reducer takes one writer; a second writer throws at construction. An unwritten key reads `undefined`. Synthesized group rows skip rules and get defaults. | user |
| P5 | 2 | A throwing rule degrades to the default and reports once per rule, until a later evaluation of that rule succeeds. The engine guards generically; the message names the rule. | user |
| P6 | 4 | `attr` is the bare suffix (`'badge'` gives `data-badge`); a value starting with `data-` is refused. The clash with library attributes is checked in `createRowMetaKey`; two keys sharing one `attr` on one table throw at table construction. The directive reads the list of `attr` keys from a read-only store member. | user |
| P7 | 5 | The key maps get a `hiddenRowIds` input instead of a pre-filtered order. ArrowLeft on a child whose parent is hidden stays on the child. `aria-rowcount` = `totalRowCount` minus hidden rows in `rows()`; a feature-overridden `totalRowCount` is left unchanged. Collapsed hidden children are not subtracted. | user |
| P8 | 6 | `selectAllIds` reads hidden through one extra core member. `includeHidden: true` also includes rule-hidden rows. | user |
| P9 | 7 | A declared tree rule replaces the structural `hasChildren`; no rule keeps the structure. One `expandable` key per feature. Tree `state()` ignores hidden rows. `expand(undefined, { includeHidden: true })` does not bring back rule-hidden rows. | user |
| P10 | 7 | Panel chevron (ADR-0032): `ngsTablePanelToggle` on a row the `expandable` rule rejects is disabled, writes `data-expandable="false"`, and its click does nothing ("disable and mark"). It reads the panel key through `rowStateOf`. | user |
