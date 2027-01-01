---
title: UI Layer — Core Structural Directives
type: architecture
version: 0.3
date: 2026-07-31
capability: core
spec: drilled
code: partial
audience: developers
---

# UI Layer — Core Structural Directives

## Executive Summary

Always-present, one-per-element directives (`ngpTable`, `ngpTableRow`, `ngpTableCell`) and the store-connection mechanism they all rely on. These exist on every NG Signal Table instance regardless of which optional features are composed in.

**Revised 2026-07-31:** the store connection was reworked for `createTable()` (which returns an instance, not a class), and `ngpTableRow` now carries a `RenderRow` rather than a raw row or a bare `RowId`. Both revisions are recorded in their own sections below.

**What is shipped vs. specced here:** `ngpTable` and `ngpTableRow` match this spec. `ngpTableCell` exists but diverges — the shipped directive takes a **0-based column index** and writes `role`/`aria-colindex` only, not the `[ngpTableCell]="columnId"` + `data-column-id` + token-driven styling described below. A `ngpTableHeaderCell` directive also ships without being specced in this file.

---

## Store Connection Pattern

**Decision (revised 2026-07-31):** the store instance enters the template through a **single required input on `ngpTable`**. `NgpTableDirective` self-provides under the `NGP_TABLE_STORE` token via `useExisting`, so every descendant directive injects the token and reads `.store()`.

**Why:** `createTable(data, config, ...features)` returns a **live store instance**, not a class — it is a component field, owned by the component's injection context and torn down with it (see `../1-state/architecture.md` and `createTable()`'s own JSDoc: "There is no DI token to provide or inject; consumers hold the returned instance directly"). An instance created at field level cannot appear in that same component's `providers: []`, so the class-provider approach is structurally impossible. Handing the instance to `ngpTable` as an input, and letting the _directive_ be the DI anchor, gets the instance into DI without asking the consumer to write any provider wiring at all.

```ts
export const NGP_TABLE_STORE = new InjectionToken<NgpTableDirective>('NGP_TABLE_STORE');

@Directive({
  selector: 'table[ngpTable]',
  providers: [{ provide: NGP_TABLE_STORE, useExisting: NgpTableDirective }],
})
export class NgpTableDirective {
  // `unknown` row type at the directive boundary — directives never touch row shape,
  // only `columns()` / `rows()` identity. Consumers keep their own narrow type on the
  // instance they hold.
  readonly store = input.required<TableStore<unknown>>({ alias: 'ngpTable' });
}
```

```ts
// Consumer — no providers block, no store class, no token
@Component({
  /* ... */
})
export class ProductsComponent {
  protected readonly data = signal(products);
  protected readonly table = createTable(
    this.data,
    { trackBy: 'id', columns: createColumns(this.data, (col) => [col('name'), col('status')]) },
    withSorting(),
  );
}
```

```html
<table [ngpTable]="table">
  …
</table>
```

```ts
// Any NG Signal Table directive
@Directive({ selector: '...' })
export class NgpTableXDirective {
  private readonly table = inject(NGP_TABLE_STORE);
  protected readonly columns = computed(() => this.table.store().columns());
}
```

**Rejected:**

- `provideTableStore(StoreClass)` + class-aliasing token — the original decision here, invalidated when `createTable()` moved from returning a generated class to returning an instance (commit `58bc7bc`). There is no class to provide.
- Consumer-authored `{ provide: NGP_TABLE_STORE, useValue: … }` — the instance is a field of the very component that would declare the provider; needs a factory + holder component to work at all. Pushes real wiring burden onto every consumer.
- `[store]` input on _every_ directive — maximum explicitness, but repeats the store on every `<th>`/`<td>`. The root-only input above gets the same explicitness at one site.

---

## Directive Granularity Principle

Structural elements get one coarse directive each, always present. Interactive/optional behaviors (see [`sort.md`](sort.md), future `selection.md`/`resizing.md`/`drag-drop.md`) get one fine-grained directive each, stacked on top only when needed.

No `*`-prefixed (Angular structural) directives anywhere in NG Signal Table — locked in `overview.md`. "Structural" in this document means _always-present, one-per-element_, unrelated to Angular's DOM-insertion sense of the word.

---

## Directive: `ngpTable`

| Element | `<table>`                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role    | Root directive and **store anchor**. Takes the `createTable()` instance as its input and provides _itself_ under `NGP_TABLE_STORE` (see Store Connection Pattern above), so descendants resolve the store through DI without any consumer-authored providers. Also the anchor selector for `table[ngpTable]`-scoped styling. Instantiates nothing — the store's lifetime belongs to the component field that created it. |
| Inputs  | `[ngpTable]="table"` — required, the `createTable()` instance                                                                                                                                                                                                                                                                                                                                                            |
| ARIA    | `role="treegrid"` if and only if `withTree()` is composed, else `role="grid"`; `aria-rowcount` (the table's row count minus rows a `hidden` rule marks; a count a feature overrode, such as a server total, is left as is), `aria-colcount`. The role follows the table the host is bound to, never row data. Keyboard model: see [Grid navigation](#grid-navigation).                                                                                                                                                                                  |
| Notes   | Coexists with `style="table-layout: fixed;"` when virtual scroll is in use (see `virtual-scroll.md`)                                                                                                                                                                                                                                                                                                                     |

---

## Directive: `ngpTableRow`

| Element | `<tr>`                                                                                                                                                                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Role    | Row identity anchor. Carries the row's `RenderRow` and republishes it under `NGP_TABLE_ROW` so any row-scoped feature directive (selection, expansion, drag-drop) resolves the row through DI instead of taking its own duplicate input.                     |
| Inputs  | `[ngpTableRow]="renderRow"` — required on data rows (see below for header rows)                                                                                                                                                                              |
| Notes   | Applies uniformly whether the row was rendered via native `@for` or CDK's `*cdkVirtualFor` — Angular permits a structural directive (CDK's) and attribute directives (`ngpTableRow`) stacked on the same element with no conflict (see `virtual-scroll.md`). |

**Decision (2026-07-31):** binds to `RenderRow<TRow>`, not to the raw `TRow` and not to a bare `RowId`.

**Why `RenderRow` and not the row object:** `with-grouping.md` already commits the UI layer to consuming `renderRows()` rather than `rows()`, and group header rows are _not_ `TRow`s — their `id` is synthesized (`` `group:${columnId}:${value}` ``) and their `data` is `null`. A directive that took `TRow` and derived `store.trackBy(row)` internally could not represent a group header at all, foreclosing `withGrouping()`'s render layer as specced.

**Why `RenderRow` and not a bare `RowId`:** the id alone handles synthetic group ids fine, but drops `depth` and `kind` — pushing grouping indentation and group-vs-data branching back into every consumer's template, and forcing feature directives that need the row object to look it up themselves.

```ts
export const NGP_TABLE_ROW = new InjectionToken<NgpTableRowDirective>('NGP_TABLE_ROW');

@Directive({
  selector: 'tr[ngpTableRow]',
  providers: [{ provide: NGP_TABLE_ROW, useExisting: NgpTableRowDirective }],
  host: {
    '[attr.data-row-kind]': 'renderRow().kind',
    '[attr.data-depth]': 'renderRow().depth',
    '[attr.data-hidden]': "renderRow().hidden() ? '' : null",
    '[style.--ngp-table-row-depth]': 'renderRow().depth',
  },
})
export class NgpTableRowDirective {
  readonly renderRow = input.required<RenderRow<unknown>>({ alias: 'ngpTableRow' });

  readonly rowId = computed(() => this.renderRow().id);
  readonly isGroupHeader = computed(() => this.renderRow().kind === 'group');
}
```

**Row rule state ([ADR-0031](../../adr/0031-row-rule-state-is-a-signal-per-row.md)).** The row
directive also writes:

- `data-hidden` — present while a `hidden` rule marks the row. The row stays in `renderRows()`;
  the consumer skips it with `@if (!row.hidden())` or CSS. This is not ADR-0017's "hidden" (a
  row removed from `rows()` under a collapsed parent).
- `data-<attr>` for every row rule key created with `createRowMetaKey({ attr })`, per ADR-0026:
  attribute present for `true`, absent for `false`/`undefined`/`null`, the value for a string or
  number, never a class. `attr` is the bare suffix (`'badge'` writes `data-badge`); a value
  starting with `data-`, a name the library already writes (`data-row-kind`, `data-depth`,
  `data-hidden`), or one used by two keys on one table is refused at construction. Custom keys
  never write `aria-*` (ADR-0029).

`data-row-kind` / `data-depth` follow `styling-tokens.md`'s convention (state as `data-*`), so group headers and nesting indentation are styleable without a second input. `--ngp-table-row-depth` carries the same depth as a CSS custom property, so one `calc(var(--ngp-table-row-depth) * <step>)` rule indents any depth and inherits into cells and buttons. The row's attribute set is `role`, `data-row-kind`, `data-depth`, `aria-rowindex` and `--ngp-table-row-depth`. It carries no `aria-expanded` yet: ARIA allows that on a row only inside a `treegrid`, and the host is `role="grid"` until `withTree()` (ADR-0030) — expansion state lives on the toggle button.

Row-scoped feature directives then read the row from DI — no repeated binding per directive:

```ts
@Directive({ selector: '[ngpTableExpandToggle]' })
export class NgpTableExpandToggleDirective {
  private readonly row = inject(NGP_TABLE_ROW);
  private readonly table = inject(NGP_TABLE_STORE);

  onActivate(): void {
    this.table.store().toggleExpanded(this.row.rowId()); // RowId — real or synthetic
  }
}
```

**Header rows:** the `<tr>` inside `<thead>` has no `RenderRow`. It carries no `ngpTableRow` at all — it is not a data row, nothing row-scoped is ever nested in it, and giving it a sentinel `RenderRow` would be a lie the type system can't catch. Header `<th>`s are addressed by `ngpTableColumn` (see `columns.md`) and are keyboard focus targets, not rows (see [Grid navigation](#grid-navigation)).

---

## Directive: `ngpTableCell`

| Element                             | `<td>`                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Role                                | Data cell, `role="gridcell"`, and a roving `tabindex` (see [Grid navigation](#grid-navigation)). Applies token-driven default styling + `data-*` attributes (e.g. `data-column-id`). Cell widgets are handled by the table host (see [Widgets in cells](#widgets-in-cells)); the cell directive itself has no click handling or value formatting. |
| Inputs                              | `[ngpTableCell]="columnId"`                                                                                                                                                                                                                                                                                                                       |
| Why a directive and not bare markup | Kept minimal deliberately, so it's queryable/extensible later (e.g. via `@ContentChildren` or host injection) without a breaking template change — a future `ngpTableCellEdit` or `ngpTableDragHandle` could target it without altering the consumer's existing markup.                                                                           |
| Accessibility                       | No default `aria-label` (see `accessibility.md` — text content is the accessible name). No `aria-live` (see `accessibility.md` and `virtual-scroll.md` — CDK recycles `<td>` nodes; per-cell live regions would fire spurious announcements on scroll).                                                                                           |

```html
<td [ngpTableCell]="col.id" [attr.data-column-id]="col.id">
  {{ renderRow.data ? col.accessor(renderRow.data) : '' }}
</td>
```

---

## Grid navigation

The body is a `grid` (or, with `withTree()`, a `treegrid`) of `gridcell`s with one Tab stop ([ADR-0030](../../adr/0030-table-wide-keyboard-model.md)).

- **Roving tabindex.** The cell at the stored position has `tabindex="0"`; every other data cell has `-1`. A group header's full-width `ngpTableCell` is its stop, with the same `0` / `-1` rule. A group row that renders one cell per column (e.g. per-column aggregates) puts `ngpTableCell` on its first cell only.
- **Entry.** With no stored position, the Tab stop is the first data row's first cell. Afterwards it is the last focused cell.
- **Keys.** Arrow keys move one cell. `Home` / `End` go to the row's first / last cell. `Ctrl` (`Cmd`) + `Home` goes to the first header cell; `Ctrl` (`Cmd`) + `End` to the last cell of the last row. There is no wrap: at an edge the position stays and the key is still handled. `Ctrl` + an arrow key, and `Alt` / `Shift` combinations, are not handled.
- **Header row.** Header cells are arrow stops. `↑` from the first data row reaches the same-column header cell; `↓` returns to the same column. `←` / `→` / `Home` / `End` move across header cells. No wrap.
- **Paging.** `Page Up` / `Page Down` move by the visible row count in the same column and stop at the first / last row. The count is the nearest vertically scrollable ancestor's height divided by the focused row's height, read at keypress; it falls back to 10 when there is no scrollable ancestor or a height is 0. On a header cell the page keys do not move.
- **RTL.** When the host's computed `direction` is `rtl`, read at keypress, `←` / `→` swap meaning.
- **Click.** Focus landing in a cell, by click or otherwise, moves the position to that cell.
- **DOM focus.** The position always moves. DOM focus follows only while focus is already inside the grid, or when the move was made with `focus.moveTo(target, { focusElement: true })`. No focus is taken on load.
- **Hidden rows.** Arrow, `Home` / `End` and paging steps skip rows a `hidden` rule marks. The
  rows keep their `aria-rowindex`, so the index may have gaps, which ARIA allows. `←` on a
  child whose parent is hidden stays on the child.
- **Opt out.** A key whose `keydown` was already `preventDefault()`-ed (for example by an inner control) is ignored by the grid.

### Treegrid row focus

Under `role="treegrid"` (`withTree()` composed) a data row is a focus target of its own, stored as `{ area: 'body', rowId, columnId: null }`. Rows and cells both take part in the arrow order. Group header rows (their cell is the stop) take part through that cell; detail panels do not.

- **Roving tabindex.** The row at the stored position has `tabindex="0"`; its cells then have `-1`. When a cell is the position, the row has `-1`. The table keeps one Tab stop.
- **Entry.** With no stored position, the Tab stop is the first data row itself, not its first cell.
- **Row keys.**
  - `↑` / `↓` move to the previous / next row. `↑` from the first row goes to the first header cell, and `↓` from a header cell goes to the first row.
  - `Home` / `End` go to the first / last row. `Page Up` / `Page Down` move by the visible row count. No wrap.
  - `→` enters the row's first cell. On a collapsed expandable row, `ngpTableTreeRow` expands it first (see [`tree.md`](tree.md#keyboard)).
  - `←` goes to the parent row, the nearest earlier row with a smaller depth. A top-level row stays put. On an expanded row, `ngpTableTreeRow` collapses it first.
- **Cell keys.** As in a grid, except `←` on a row's first cell returns to its row.
- **Feature keys.** A feature directive handles its key on its own element in the bubble phase and calls `preventDefault()`. Core navigation skips a prevented key. No registration API.
- **Click.** Focus landing on a row moves the position to the row. Focus landing on a cell inside it moves the position to the cell.
- **Tab on a row.** While the row is the position, the operable widgets in its cells get their original `tabindex` back, so Tab walks them and then leaves the grid. Cells that hold a nested `grid`, `treegrid`, `listbox` or `tree` stay out. Moving to a cell or another row, or focus leaving the grid, puts the widgets back to `-1`.
- **Grid host.** In a `role="grid"` table a row registers no target and binds no `tabindex`.

### Widgets in cells

A body cell is classified by the focusable elements it holds. Disabled, `aria-hidden`, hidden inputs and `tabindex="-1"` elements are not counted.

- **Single-widget cell.** Exactly one counted widget, and it is a button, a link, a checkbox or a radio. The widget holds the Tab stop when its cell is the position. Focus lands on the widget, not the cell. No second Tab stop appears.
- **Composite cell.** Two or more counted widgets, one text-like or `contenteditable` widget, or any `grid`, `treegrid`, `listbox` or `tree` inside. The cell itself is the Tab stop.
  - `Enter` or `F2` on the cell enters it: its widgets join the Tab order and focus moves to the first one.
  - `Esc` or `F2` inside an entered cell exits it and returns focus to the cell. Both keys are consumed.
  - A pointer click into a widget of a composite cell enters it.
  - Focus leaving the entered cell exits it.
  - Arrow keys inside an entered cell are left to its widgets.
- **Tab order.** Every cell descendant outside an entered cell has `tabindex="-1"`, so the table has one Tab stop. The original `tabindex` is restored on entry, and a binding that changes it later is tracked.
- **Editable targets.** Keys typed in a text input, textarea, select or `contenteditable` element never navigate the grid. A widget that calls `preventDefault()` keeps any key.
- **Nested grid.** A `grid` or `treegrid` inside a cell makes it a composite cell. The inner grid owns its keys once the cell is entered.

---

## Open Questions

None outstanding for this file specifically — see `3-ui/architecture.md` for cross-cutting open items (row height/`itemSize`, testing strategy).
