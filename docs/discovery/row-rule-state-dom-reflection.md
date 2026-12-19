# Does Signal Forms reflect rule state to the DOM, and what is the table prior art for row state as host attributes/classes?

**Date:** 2026-12-16 · **Depth:** standard

## Answer

- Signal Forms reflects **only** `disabled`, `readonly`, `required`, `name`, `min`, `max`, `minLength`, `maxLength` — as **attributes**, only on **native form elements** (`input`/`select`/`textarea`). `hidden`, `pattern`, custom metadata, `aria-*` and `ng-*` classes are **never** written. [S1][S2][S3]
- Custom controls and non-form hosts (e.g. `<tr>`) get **no** DOM writes; they get `input()`s only. `hidden` is a signal for `@if`; docs say so and dev mode warns if a hidden field is still rendered. [S1][S4][S5]
- Only extension hook: `provideSignalFormsConfig({ classes: { name: predicate(binding) } })` — class toggles only, no attributes/data-*. Custom metadata keys must be bound by the consumer. [S1][S6]
- Table prior art: nobody reflects consumer rule state automatically. AG Grid = class rules, shadcn/TanStack = consumer writes `data-state`, CDK = none, `@angular/aria` grid = `aria-*` + `data-*` via host/effect. [S9][S11][S13][S14]
- ARIA: `aria-readonly` is for grid/gridcell, **not row**. `aria-disabled` on row is allowed in 1.2 but flagged for future restriction. [S15][S16][S17]

## Method

- Versions pinned: `@angular/forms@22.3.3` (unpkg `package.json`: exports `.`, `./signals`, `./signals/compat`) [S1]; `@angular/aria@22.3.3`; `primeng@22.1.6` (registry latest); `@tanstack/table-core@8.21.3`; AG Grid `b36.3.0`; MUI X `v9.18.0`; Angular CDK `main` (**unpinned**, no tag read).
- Source classes: unpkg bundle reads of `fesm2022/*.mjs` and `types/*.d.ts` at 22.3.3; docs at git tag `v22.3.3` (`adev/src/content/guide/forms/signals/`). WebFetch returns model summaries with a 125-char quote cap, so function bodies are described or partially quoted. Local `node_modules/@angular/forms` is **22.2.2**, not 22.3.3 — used only to cross-check `setNativeDomProperty` (identical behaviour reported at 22.3.3) [S3][R1].
- Reliability: no browser run; DOM claims come from source reading, not observed output.

## Evidence

### 1. What `[formField]` writes

- Directive: `selector: '[formField]'`, `exportAs: 'formField'`, `controlCreate: { passThroughInput: 'formField' }`; strategy order is value accessor → custom control → native element. [S2]
- Bound state names (`FIELD_STATE_KEY_TO_CONTROL_BINDING`): `disabled, disabledReasons, dirty, errors, hidden, invalid, max, maxLength, min, minLength, name, pattern, pending, readonly, required, touched`. [S2]
- Gate for DOM writes, verbatim logic: [S2]

```js
elementAcceptsNativeProperty(key) {
  if (!this.elementIsNativeFormElement) { return false; }
  switch (key) {
    case 'min': case 'max': return this._elementAcceptsMinMax ??= _elementAcceptsMinMax(this.element);
    case 'minLength': case 'maxLength': return this.elementAcceptsTextualValues;
    case 'disabled': case 'required': case 'readonly': case 'name': return true;
    default: return false;
  }
}
```

- Writer is `setNativeDomProperty` and it writes **attributes**, not properties: `name` → `setAttribute(name, value)`; `disabled`/`readonly`/`required` → `setAttribute(name, '')` when truthy else `removeAttribute`; `min/max/minLength/maxLength` → `setAttribute(name, value.toString())` or remove when `undefined`; any other name → no-op. [S3][R1]
- Native path calls `host.setInputOnDirectives(name, value)` for every name, then writes the DOM only if `elementAcceptsNativeProperty(name)`. [S2]
- Custom-control path: same, but DOM write also requires `!host.customControlHasInput(name)`. Since non-form hosts fail the first gate, nothing is written. [S2]
- Custom-control inputs the directive binds (docs table): `touched, dirty, errors, invalid, pending, disabled, disabledReasons, readonly, hidden, required, min, max, minLength, maxLength, pattern, name`. All optional except `value`/`checked`. [S7]
- `FormUiControl` doc: `disabled` — "An input to receive the disabled status for the field. If implemented, the `Field` directive"; `FormValueControl.value` is the only required member. [S8]
- No `aria-*` string appears in the directive code read (`signals.mjs`, `_validation_errors-chunk.mjs`). [S2][S9a]
- `ng-valid`/`ng-invalid` appear in `signals.mjs` only as CSS `animation:` keyframe names for `animationstart` validity detection, not as classes. [S2]
- Old class names (`ng-valid`, `ng-touched`, `ng-dirty`) are host bindings of `NgControlStatus` (`[formControlName],[ngModel],[formControl]`), not signal forms. [S10]
- `NG_STATUS_CLASSES` is absent from `_structure-chunk.d.ts` at 22.3.3. [S6]

### 2. `hidden`

- `hidden` is passed to `setInputOnDirectives` only; falls to `default → false`, so no `hidden` attribute is ever set. [S2]
- Docs: "`hidden()` … visibility in template is controlled with `@if`"; example guard `@if (!form.publicUrl().hidden())`. [S4]
- JSDoc on `hidden()`: "If a field may be hidden it is recommended to guard it with an `@if` in the template". [S8]
- Dev mode (`ngDevMode`): `registerAsBinding` effect logs `Field '<path>' is hidden but is being rendered. Hidden fields should be removed from the DOM using @if.` — i.e. rendering a hidden bound field is treated as misuse. [S2]

### 3. Metadata and classes

- Docs: metadata is read via `state.metadata(KEY)` / `hasMetadata(KEY)`; `metadata(KEY)` returns `undefined` if no rule registered it. Examples only use interpolation/`@if`; no DOM-attribute binding. [S11]
- `REQUIRED`, `MIN`, `MAX`, `PATTERN` are metadata keys; `MIN`/`MAX` delegate to `MIN_NUMBER`/`MIN_DATE` etc. They reach a native element only through the bound names above (`pattern` does not). [S6][S2]
- Custom keys: `createMetadataKey<T>()` / `createMetadataKey(reducer)`; no reflection hook. Consumer must bind, e.g. `[attr.data-x]="f().metadata(KEY)?.()"` (consumer-side pattern, derived from the read API; not in docs). [S6][S11]
- Extension hook: `SignalFormsConfig.classes` — "A map of CSS class names to predicate functions that determine when to apply them." Predicate receives a `FormFieldBinding`; applied by `installClassBindingEffect` via `renderer.addClass/removeClass` in `afterRenderEffect`, skipped when the field is orphaned. [S6][S2]

```ts
// provided with provideSignalFormsConfig(...): Provider[]
interface SignalFormsConfig {
  classes?: { [className: string]: (binding: FormFieldBinding) => boolean };
}
```

- `FormFieldBindingOptions` only offers `focus` and `reset` — no attribute hook. [S6]

### 5. Readonly vs disabled vs hidden semantics

- Validation skip, one expression: `shouldSkipValidation = hidden() || disabled() || readonly() || isOrphaned()`; sync/async errors return `[]` and `status` is `'valid'`. So **readonly excludes validation exactly like disabled**. [S9a]
- Propagation: `readonly` = parent readonly OR own logic; `disabled` = non-empty `disabledReasons`, which start with the parent's reasons; `hidden` is reported defined like `readonly` (parent OR own). [S9a]
- Docs: disabled/hidden/readonly fields don't affect parent validity/touched/dirty; readonly "affects editability and validation, but does not change the field's value". [S4]
- Submit: docs only say "Hidden, disabled, and readonly fields are skipped" in the mark-touched step; the value passed to the action is "the form's current value" — no stated value filtering. [S12]
- `submit` default gate is `!untracked(node.invalid)`; no value-pruning seen in the code read. [S9a]

### 4. ARIA

- Row: `row` supports `aria-colindex, aria-expanded, aria-level, aria-posinset, aria-rowindex, aria-setsize, aria-selected`; `aria-disabled` is inherited (from `group`/`widget`). Spec note: "While aria-disabled is currently supported on row, in a future version the working group plans to prohibit its" use, with the remainder (per fetch) excepting rows inside `grid`/`treegrid`. [S15]
- `aria-disabled` "Used in Roles": application, button, composite, gridcell, group, input, link, menuitem, scrollbar, separator, tab; global use deprecated in 1.2. [S15]
- `aria-readonly` is used directly on checkbox, combobox, **grid, gridcell**, listbox, radiogroup, slider, spinbutton, textbox; inherited into columnheader, rowheader, searchbox, switch, treegrid. **Not `row`.** [S16]
- APG grid: `aria-readonly` may be `true` on the grid (all cells read-only) or on cells where editing is disabled; grids without editing omit it; selected row/cell gets `aria-selected="true"`. APG grid page says nothing on `aria-disabled`. [S17]
- `@angular/aria@22.3.3` `ngGrid` sets `attr.aria-disabled`; `ngGridRow` sets only `role=row` + `aria-rowindex`; `ngGridCell` toggles `aria-disabled`, `aria-selected`, `data-active`, `data-anchor` in an `afterRenderEffect`. [S14]

### 3b. Table prior art

- AG Grid: `rowClass`/`getRowClass`/`rowClassRules` all take `RowClassParams`; rules "are applied again" on refresh/edit and re-evaluated on data change, false → class removed; `rowClass`/`getRowClass` classes accumulate and are not removed. [S13]
- AG Grid `RowCtrl` sets `aria-expanded`, `aria-level`, `aria-rowindex` and `ag-row-*` classes (`ag-row-selected` at init, `ag-row-focus`, `ag-row-hover`, `ag-row-odd/even`, …). No `aria-selected`/`aria-disabled`/`aria-readonly` in that file; selection is delegated to `selectionSvc`, not read. [S18]
- TanStack `table-core@8.21.3`: `row.getIsSelected()`, `row.getCanSelect()`, `enableRowSelection: boolean | ((row) => boolean)`; headless, writes no DOM. [S19]
- shadcn data-table recipe: consumer writes `data-state={row.getIsSelected() && "selected"}` on `TableRow` — the only data-attribute precedent in the table set. [S20]
- MUI X: `getRowClassName` is "a custom CSS class on each row"; `GridRow` sets `role="row"`, `data-id`, `data-rowindex`, selected class via `classes.root`, spreads `ariaAttributes` (content not read). [S21][S22]
- CDK table: `CdkRow` host = `class: 'cdk-row'`, `role: 'row'` only; `CdkRowDef.when: (index: number, rowData: T) => boolean` picks a row template ("Function that should return true if this row template should be used for the provided index"); no state attributes. Unpinned (`main`). [S23]
- PrimeNG `22.1.6` `primeng-table.d.ts`: `SelectableRow` selector `[pSelectableRow]`, inputs `pSelectableRow`, `pSelectableRowIndex`, `pSelectableRowDisabled` (signal); `p-datatable-selectable-row` / `p-datatable-row-selected` class names exist in `TableStyle`; no `data-p-selected`/`data-p-disabled`; `rowStyleClass` not declared in the d.ts. [S24]

## Comparison

| Axis                              | Signal Forms 22.3.3                       | AG Grid b36.3.0                                       | TanStack 8.21.3 / shadcn           | `@angular/aria` 22.3.3 grid        | CDK table (main)            |
| --------------------------------- | ----------------------------------------- | ----------------------------------------------------- | ---------------------------------- | ---------------------------------- | --------------------------- |
| Who writes row/field state to DOM | directive, native form elements only [S2] | grid via class rules + built-in `ag-row-*` [S13][S18] | consumer (`data-state`) [S19][S20] | library host/effect [S14]          | none [S23]                  |
| Mechanism                         | attributes via `setAttribute` [S3]        | CSS classes                                           | `data-*`                           | `aria-*`, `data-*`                 | n/a                         |
| `disabled`                        | `disabled` attr, native only [S3]         | no row `aria-disabled` in `RowCtrl` [S18]             | `getCanSelect()` only [S19]        | `aria-disabled` on grid/cell [S14] | none                        |
| `readonly`                        | `readonly` attr, native only [S3]         | not seen [S18]                                        | not modelled                       | no `aria-readonly` [S14]           | none                        |
| `hidden`                          | never; use `@if` [S2][S4]                 | n/a                                                   | n/a                                | n/a                                | n/a                         |
| Custom key → DOM                  | no; consumer binds [S11]                  | `rowClassRules` predicate [S13]                       | consumer                           | no                                 | `when` picks template [S23] |
| Extension hook                    | `classes` config (classes only) [S6]      | `rowClassRules`                                       | none (headless)                    | none seen                          | `when`                      |

## Synthesis

- Signal Forms disagrees with table libraries on **who owns reflection**: it hard-codes a closed list of native attributes and refuses `hidden`, while grids let the consumer declare rules (AG Grid) or write the attribute themselves (shadcn). A row directive exposing rule state must therefore be built by the table; Signal Forms gives no hook to reuse (attributes) and the `classes` hook only fires on elements bound with `[formField]`. [S2][S6][S13][S20]
- Signal Forms treats `hidden` as "don't render"; no table library models a hidden row as an attribute either. Consistent with exposing hidden only as a signal and filtering rows out. [S4][S2]
- Data-attribute convention exists only in headless/shadcn (`data-state`) and `@angular/aria` (`data-active`, `data-anchor`); AG Grid and PrimeNG use classes. Presence-style `toggle(attr, bool)` in `@angular/aria` matches Signal Forms' `setAttribute(name, '')` presence model. [S14][S20][S3]
- ARIA splits the two concepts by element: readonly belongs on grid/cell, disabled on row/cell/grid. A single "rule state → attribute" mapping cannot put `aria-readonly` on a row. [S15][S16]

## Against

- `aria-disabled` on `row` is flagged for future restriction; `@angular/aria` sets it on grid and cell, not row — so row-level `aria-disabled` is spec-legal today but off the beaten path. [S15][S14]
- `data-*` is not an Angular Signal Forms convention at all; it comes from React headless libs. Choosing it is an own-API decision, not ecosystem alignment. [S2][S20]

## Not researched

- `FormFieldBinding` member list (what the `classes` predicate can read).
- Signal-forms `./signals/compat` entry behaviour.
- Material `mat-row`/`MatTable` selection examples; ng-primitives data-attribute rules (already anchored in discovery-sources, not re-read here).
- Radix `data-disabled` semantics; MUI `isRowSelectable` and `Mui-disabled` class; AG Grid `selectionSvc.onRowCtrlSelected` (so `aria-selected` source on AG rows is unconfirmed).
- Observed runtime DOM for any library.

## Unverified

- Whether `hidden` propagates from parent fields: reported from `_validation_errors-chunk.mjs` summary ("defined the same way as readonly"); confirm by reading the `hidden` computed in `FieldNodeState`.
- Exact `setNativeDomProperty` source at 22.3.3: only summarised; verbatim body read at 22.2.2 (local) and matches the 22.3.3 summary. [R1]
- Whether submit omits disabled/hidden/readonly from the value: neither docs nor code read say so; the value-gathering step was not located.
- PrimeNG `rowStyleClass` existence/behaviour (not in the d.ts; likely template/prop on a different type) and whether `SelectableRow` has `host` bindings (d.ts does not expose host metadata).
- MUI `getRowAriaAttributes` output (`aria-selected`/`aria-disabled`).
- Full text of the ARIA 1.2 `row` sentence on future prohibition; the "except inside grid/treegrid" qualifier is the fetch's paraphrase.
- Pre-v22.3.3 availability of `provideSignalFormsConfig`/`classes` — not checked.

## Sources

|     | Source                                                                                                                      | Version            | Verified                                                                                                                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | https://unpkg.com/@angular/forms@22.3.3/package.json                                                                        | 22.3.3             | yes — exports, peers; pin confirmed                                                                                                           |
| S2  | https://unpkg.com/@angular/forms@22.3.3/fesm2022/signals.mjs                                                                | 22.3.3             | yes — read; quoted `elementAcceptsNativeProperty`, `FIELD_STATE_KEY_TO_CONTROL_BINDING`, `installClassBindingEffect`, dev-mode hidden warning |
| S3  | https://unpkg.com/@angular/forms@22.3.3/fesm2022/forms.mjs                                                                  | 22.3.3             | yes — read first 100 KB; `setNativeDomProperty` writes attributes (not DOM properties), which corrected the assumption of property writes     |
| S4  | https://raw.githubusercontent.com/angular/angular/v22.3.3/adev/src/content/guide/forms/signals/field-state-management.md    | tag v22.3.3        | yes — read                                                                                                                                    |
| S5  | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/directive/native.ts                    | tag v22.3.3        | yes — read; re-exports `ɵsetNativeDomProperty`, no body                                                                                       |
| S6  | https://unpkg.com/@angular/forms@22.3.3/types/_structure-chunk.d.ts                                                         | 22.3.3             | yes — read `SignalFormsConfig.classes`, metadata keys, `FormFieldBinding`; `NG_STATUS_CLASSES` absent                                         |
| S7  | https://raw.githubusercontent.com/angular/angular/v22.3.3/adev/src/content/guide/forms/signals/custom-controls.md           | tag v22.3.3        | yes — read; input table                                                                                                                       |
| S8  | https://unpkg.com/@angular/forms@22.3.3/types/signals.d.ts                                                                  | 22.3.3             | yes — read `FormUiControl`, `hidden()` JSDoc; `FormField` lives in the chunk (S6)                                                             |
| S9  | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/directive/control_native.ts            | tag v22.3.3        | yes — read; confirms loop over `CONTROL_BINDING_NAMES`                                                                                        |
| S9a | https://unpkg.com/@angular/forms@22.3.3/fesm2022/_validation_errors-chunk.mjs                                               | 22.3.3             | yes — read; `shouldSkipValidation`, propagation, submit gate; no `aria-`                                                                      |
| S10 | https://unpkg.com/@angular/forms@22.3.3/fesm2022/forms.mjs                                                                  | 22.3.3             | yes — read first 100 KB; ng-* classes belong to `NgControlStatus` only; last 66 KB not read                                                   |
| S11 | https://raw.githubusercontent.com/angular/angular/v22.3.3/adev/src/content/guide/forms/signals/field-metadata.md            | tag v22.3.3        | yes — read; no DOM reflection                                                                                                                 |
| S12 | https://raw.githubusercontent.com/angular/angular/v22.3.3/adev/src/content/guide/forms/signals/form-submission.md           | tag v22.3.3        | yes — read; silent on value filtering                                                                                                         |
| S13 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/documentation/ag-grid-docs/src/content/docs/row-styles/index.mdoc | b36.3.0            | yes — read                                                                                                                                    |
| S14 | https://unpkg.com/@angular/aria@22.3.3/fesm2022/grid.mjs                                                                    | 22.3.3             | yes — read; row sets only `aria-rowindex`, cell sets `aria-disabled/selected` + data-*                                                        |
| S15 | https://www.w3.org/TR/wai-aria-1.2/                                                                                         | WAI-ARIA 1.2       | yes — read at offsets 200000/300000/400000; row supports aria-selected, inherits aria-disabled, future-restriction note                       |
| S16 | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-readonly                          | —                  | yes — read; roles list excludes row (spec section itself not reached: truncated)                                                              |
| S17 | https://www.w3.org/WAI/ARIA/apg/patterns/grid/                                                                              | —                  | yes — read                                                                                                                                    |
| S18 | https://raw.githubusercontent.com/ag-grid/ag-grid/b36.3.0/packages/ag-grid-community/src/rendering/row/rowCtrl.ts           | b36.3.0            | yes — read; no aria-selected/disabled/readonly here                                                                                           |
| S19 | https://unpkg.com/@tanstack/table-core@8.21.3/src/features/RowSelection.ts                                                  | 8.21.3             | yes — read                                                                                                                                    |
| S20 | https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/content/docs/components/radix/data-table.mdx                    | main (unpinned)    | yes — read; `data-state` quote                                                                                                                |
| S21 | https://raw.githubusercontent.com/mui/mui-x/v9.18.0/docs/data/data-grid/style/style.md                                      | v9.18.0            | yes — read                                                                                                                                    |
| S22 | https://raw.githubusercontent.com/mui/mui-x/v9.18.0/packages/x-data-grid/src/components/GridRow.tsx                         | v9.18.0            | yes — read; `ariaAttributes` content not shown                                                                                                |
| S23 | https://raw.githubusercontent.com/angular/components/main/src/cdk/table/row.ts                                              | main (unpinned)    | yes — read                                                                                                                                    |
| S24 | https://unpkg.com/primeng@22.1.6/types/primeng-table.d.ts                                                                   | 22.1.6             | yes — read; `rowStyleClass` not declared; version from https://registry.npmjs.org/primeng/latest                                              |
| R1  | C:\Users\dmena\git\ng-table\node_modules\@angular\forms\fesm2022\forms.mjs:1309                                             | 22.2.2 (installed) | yes — read; `setNativeDomProperty` body verbatim, version differs from pin 22.3.3                                                             |
