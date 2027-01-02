---
step: 2
type: code
commit: feat
depends_on: [1]
files:
  - libs/table/src/directives/ngs-table-panel.directive.ts (new)
  - libs/table/src/directives/ngs-table-panel.directive.spec.ts (new)
  - libs/table/src/table.mock.ts
  - libs/table/src/index.ts
---

# Step 2 — ngsTablePanel: identity, inert and wiring errors

This step adds the panel directive with its minted `id`, its `inert` state and its wiring errors. It leaves `close()`, Esc and focus return to Step 3.

Decisions: [D2, D3, D4, D7, D9, D13](../../1-decisions.md) · [E45, E46, E47, E50, E52, E56](../../../../../../../decisions/expansion.md)

## Do

- Create `NgsTablePanelDirective` with this shape:

```ts
@Directive({
  selector: '[ngsTablePanel]',
  host: { '[id]': 'panelId', '[attr.inert]': 'isOpen() ? null : ""' },
})
export class NgsTablePanelDirective {
  readonly ngsTablePanel = input.required<RowId>();
}
```

- `isOpen` is a `computed` over `table.expansion().has(this.ngsTablePanel())`.
- Register with the registry in `ngOnInit`, because the input is unset in the constructor. Unregister on destroy.
- Add a `hasExpansion(table: unknown): table is ExpansionMembers` guard.
- Add a dev throw that names `ngsTablePanel` and `withExpansion()`. Mirror `hasTree` and `assertTreeComposed` in `ngs-table-tree-toggle.directive.ts`.
- Export `NgsTablePanelDirective` from `index.ts` beside the other directives.
- Add a mock row with a space in its id to `table.mock.ts`, for the escaping case (seam A).

## Watch out

- Bind `inert` through `attr.inert`, so the binding and the destroy-time write in Step 3 are both attributes.
- Step 3 adds the destroy hook (focus return, then the `inert` write). Register and unregister here without it.

## Out of scope

- `exportAs`, `close()`, Esc and focus return (Step 3).
- The toggle (#212).
- The destroy-hook `inert` write for a leaving panel (Step 3).

## Done when

- [ ] The tests in the test plan pass.
- [ ] `NgsTablePanelDirective` is exported from `index.ts`.

---

← [Step 1: Panel registry and its provider](step-1-panel-registry.plan.md) | [Step 3: ngsTablePanel: close paths and focus return](step-3-panel-close-focus.plan.md) →
