# 02 — Column directive

**What to build:** `NgsTableColumnDirective` on `<th>` for header cell identity and presentation overrides. Resolves column id against `store.columns()` via injected `NGS_TABLE_STORE`, and reads optional width override input for template-local styling.

**Blocked by:** 01 — Core directives and DI tokens

**Status:** ready-for-agent

- [ ] `NgsTableColumnDirective` — selector `[ngsTableColumn]`, required input `columnId`, optional input `width` (alias `ngsColumnWidth`)
- [ ] Computed `column` property resolves `columnId` against store's `columns()` signal
- [ ] No host bindings (presentation overrides are template-local, not element attributes)
- [ ] Export from barrel
