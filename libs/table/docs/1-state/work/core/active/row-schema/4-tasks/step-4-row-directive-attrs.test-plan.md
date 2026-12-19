# Step 4 test plan — Row directive writes data-* attributes

Step: [step-4-row-directive-attrs.plan.md](step-4-row-directive-attrs.plan.md) · Spec: `libs/table/src/directives/ngp-table-row.directive.spec.ts` (new) for seams A–F; seams G and H go in the `engine/row-rules/` spec that step 2 creates next to `createRowMetaKey`.

## Harness
- No spec exists yet for `NgpTableRowDirective`. Copy the host layout from `ngp-table-tree-row.directive.spec.ts`: a host component that holds `row = signal<RenderRow<unknown>>(mockDataRenderRow())`, plus `<tr [ngpTableRow]="row()">` inside `<table><tbody>`.
- Build rows with `mockDataRenderRow({ hidden, meta })` overrides from `table.mock.ts`. Step 2 adds the `hidden`/`meta` fields to `RenderRow`. Any new fixture (a meta-backed row, a store that lists the keys with an `attr`) goes in `table.mock.ts`, not inline (lib CLAUDE.md).
- `hidden` and `meta` must be real writable signals in the fixture. Seams E and F flip them after the first render. A plain function returning a constant cannot test reactivity.
- Attribute names chosen at runtime cannot be host bindings. The code will most likely write them with `Renderer2` inside an `effect()`. After every change, call `fixture.detectChanges()` and then `TestBed.tick()`, or the effect has not run yet.
- To check presence, use `hasAttribute(...)` and `getAttribute(...) === ''`. Never assert `'true'`. ADR-0026 §1 makes `="true"` the bug.
- No assertion reads a class. ADR-0026 §3 says the library binds no classes.
- Seams G and H are pure engine tests. No `TestBed`.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| D6 | `row.hidden()` true → `data-hidden` present; false → absent | A |
| D10a | Custom key with `attr`, value `true` → attribute present, `""` | B |
| D10b | `false` / `undefined` / `null` → attribute absent | C |
| D10c | String or number → written as the attribute value | D |
| D10d | Attribute follows the value as it changes, on the same row element | E, F |
| D10e | `attr` clashing with `data-row-kind` / `data-depth` / `data-hidden` is refused | G |
| D10f | Two keys sharing one `attr` (decide in spec) | H, if the Open item below is decided "refuse" |
| ADR-0026 §1 | Presence, never `="true"`/`="false"` | A, B (asserted inside them) |

## Stubs (red phase)
- None decidable from the outline. The directive needs a list of the keys this table declared with an `attr`. Neither step 2 nor step 4 names that surface (see Open). Whatever symbol is chosen there gets a stub that throws `not implemented`. `createRowMetaKey` already exists after step 2, so seams G and H need no stub.

## Seams (red→green order; G and H do not depend on A–F and can go first or in parallel)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | `hidden` signal true → `data-hidden=""`; set false → attribute removed | writes data-hidden as a presence attribute that follows row.hidden() | high/high | Writing `"true"`/`"false"`, a binding that never removes the attribute, or reading `hidden` without calling it. Red at red: the presence assertion fails. Damage is high: D6 makes the consumer's `@if`/CSS hide the row through this attribute, so a stuck or missing attribute shows hidden rows or hides visible ones. |
| B | Key `{ attr: 'locked' }`, value `true` → `data-locked=""` | writes a true custom key as an empty data-* attribute | high/high | The base case for custom keys: the attribute name is built from `attr`, and `true` gives `""`, not `"true"`. Red at red. |
| C | Same key, value `true` first, then each of `false`, `undefined`, `null` → attribute absent | removes the attribute for false, undefined and null | high/high | Checks like `value !== false` or `value != null` let one of the three through, or write `"null"`/`"false"`. The test starts with `true` so it is red at red; an absent-only test would already pass against an empty directive. |
| D | String `'gold'` → `data-badge="gold"`; number `0` → `data-badge="0"` | writes string and number values as the attribute value, including 0 | high/high | A truthy check that drops `0` (falsy), or treating every non-boolean as presence. Red at red. |
| E | Meta signal `'gold'` → `'silver'` → `undefined`, same row → value updates, then the attribute is removed | updates and removes the attribute when the key's value changes | high/high | Writing once at construction (the `registerRowElement` effect pattern next to it runs once), or leaving an old attribute behind when the value becomes absent. Red at red. |
| F | Host swaps in a new `RenderRow` object with the same id and a different meta value → attribute follows the new row | follows a replaced RenderRow input with the same id | high/low | `@for` tracks by id, and `renderRows` rebuilds the row objects on every pass (ADR-0031), so the input changes while the element stays. Catches an effect that captured the first row's signals. If keys are cached by `RowId` (ADR-0031), the same signal often comes back, so this path is rare. Red at red. |
| G | `createRowMetaKey({ attr: 'hidden' })`, `'row-kind'`, `'depth'` → each throws, and the message names the attribute | refuses an attr that clashes with a library attribute | high/low | A key that overwrites `data-hidden` breaks D6, and one that overwrites `data-row-kind` breaks every consumer selector. Write it as one table-driven test over the three names. Red at red: step 2's `createRowMetaKey` does not throw. The attr form depends on the Open item below. |
| H | Two keys with `attr: 'badge'` declared on one table → construction throws, naming the attr | refuses two keys that share one attr on the same table | high/low | Two writers on one attribute, where the winner depends on effect order (silent and not deterministic). Only applies if "refuse" is decided. Red at red. |

## Not tested
- A key with no `attr` writes no attribute. It has no name to write, so the directive cannot produce one. A test could not fail.
- Custom keys writing `aria-*` (ADR-0029). This cannot happen if the library adds the `data-` prefix itself (see Open). If the full name is passed instead, it becomes a refusal case and joins seam G.
- The type rule "`attr` only for string, number or boolean values". That rule is in `createRowMetaKey`'s signature, which step 2 owns. Its type test belongs there.
- `data-row-kind`, `data-depth`, `aria-rowindex` and `--ngp-table-row-depth`. Existing bindings, unchanged by this step. A simple pass-through binding (unit-test skip list).
- Empty string `''` gives `data-x=""`, the same as `true`. Plain pass-through of a string value; ADR-0026 does not treat it differently.
- Whether the clash throw is wrapped in an `ngDevMode` check. Gating is framework behaviour, and specs run in dev mode.
- Hidden rows staying in `rows()`. Owned by steps 2 and 3, not the directive.

## Open
- **How the directive learns which keys have an `attr`.** The directive iterates the keys this table declared with an `attr`. Neither step 2's outline nor this one names that surface: a store member listing them, or something read off `RenderRow`. Recommend a read-only store member that step 2's `metadata` registration fills, read through `NGP_TABLE_STORE`. It stays per table and needs no per-row cost. Until the signature is fixed, the stub list and the `table.mock.ts` fixture cannot be written.
- **What form `attr` takes.** D10's examples use a bare suffix (`'badge'`, giving `data-badge`), but the clash list is written as full names. Recommend: the bare suffix, with the library adding `data-` and checking clashes on the full name. Also refuse a value that already starts with `data-`. That rules out `aria-*` by construction. Seam G's inputs follow this choice.
- **Two keys sharing one `attr` (the decision ADR-0031 left to the spec).** Recommend refusing it with a throw when the table is constructed, if two keys declared on the same table share an `attr`. Do not check it in `createRowMetaKey`: keys are created at module level, and two tables may each use one of them. Allowing it ("last writer wins") would make the result depend on effect order. If "allow" is chosen, drop seam H and record the reason under Not tested.
- **Where the clash check runs.** Either in `createRowMetaKey` (at module load, dev-gated per ADR-0014) or at table construction together with the shared-attr check. Recommend `createRowMetaKey` for the fixed library-name clash (no table needed) and table construction for the shared-attr case. This decides which spec seam G goes in.
