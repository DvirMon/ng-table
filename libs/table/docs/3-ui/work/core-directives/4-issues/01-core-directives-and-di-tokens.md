# 01 — Core directives and DI tokens

**What to build:** `NgTableDirective` on `<table>` (store anchor, provides `NG_TABLE_STORE`), `NgTableRowDirective` on `<tr>` (carries `RenderRow`, provides `NG_TABLE_ROW`), and both injection tokens. This unblocks all feature directives (sort, selection, expansion, etc.) that depend on row or store DI.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] `NG_TABLE_STORE` token (`InjectionToken<NgTableDirective>`)
- [ ] `NG_TABLE_ROW` token (`InjectionToken<NgTableRowDirective>`)
- [ ] `NgTableDirective` — selector `table[ngTable]`, required input `store`, self-provides under `NG_TABLE_STORE`
- [ ] `NgTableRowDirective` — selector `tr[ngTableRow]`, required input `renderRow`, computed `rowId`, host bindings for `data-row-kind` and `data-depth`, self-provides under `NG_TABLE_ROW`
- [ ] Type-safe (no `any`/`unknown` at the injection boundary; directives use `unknown` row type only)
- [ ] Both directives export from barrel
