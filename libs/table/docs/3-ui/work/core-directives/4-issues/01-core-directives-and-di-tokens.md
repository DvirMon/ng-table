# 01 — Core directives and DI tokens

**What to build:** `NgsTableDirective` on `<table>` (store anchor, provides `NGS_TABLE_STORE`), `NgsTableRowDirective` on `<tr>` (carries `RenderRow`, provides `NGS_TABLE_ROW`), and both injection tokens. This unblocks all feature directives (sort, selection, expansion, etc.) that depend on row or store DI.

**Blocked by:** None — can start immediately.

**Status:** ready-for-agent

- [ ] `NGS_TABLE_STORE` token (`InjectionToken<NgsTableDirective>`)
- [ ] `NGS_TABLE_ROW` token (`InjectionToken<NgsTableRowDirective>`)
- [ ] `NgsTableDirective` — selector `table[ngsTable]`, required input `store`, self-provides under `NGS_TABLE_STORE`
- [ ] `NgsTableRowDirective` — selector `tr[ngsTableRow]`, required input `renderRow`, computed `rowId`, host bindings for `data-row-kind` and `data-depth`, self-provides under `NGS_TABLE_ROW`
- [ ] Type-safe (no `any`/`unknown` at the injection boundary; directives use `unknown` row type only)
- [ ] Both directives export from barrel
