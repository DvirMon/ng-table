# Step 6 test plan — selectable rule, remove enableRowSelection

Step: [step-6-selectable-rule.plan.md](step-6-selectable-rule.plan.md) · Spec: `libs/table/src/api/features/with-selection/feature.spec.ts`, `libs/table/src/api/features/with-selection/utils.spec.ts`, types in new `libs/table/src/api/features/with-selection/feature.types.spec.ts`

## Harness
- Reuse the specs' own helpers: `inContext()` (TestBed injection context), `makeColumns()`, `mockRows` (ids 1, 2, 3), `mockTrackBy`. Don't inline new fixtures.
- Hidden rows come from the real `withRowSchema((p) => hidden(p, { when }))` from step 3. Never mock or stub the engine `hidden` slot. Seams C to E only prove something against the real slot.
- To flip a rule at runtime, make `when` read a `signal()` and call `.set()`. Call `TestBed.tick()` after the flip, the same way the existing data-write specs do. Don't use a plain `Set` mutation: a cached per-row rule signal would not see it.
- `initialSelection` is gated inside `buildSelectionSpec`, in the factory body. So the `selectable` rule state must be readable at construction, not only after `setup`. The migrated seed test below catches this. Don't move the seed to make it pass.
- **The `enableRowSelection` specs move to `selectable` (D22).** The user ruled this change, so it is not a loosening. Keep each assertion as it is and change only the rule source, from `withSelection({ enableRowSelection: pred })` to `withSelection({ schema: (p) => { selectable(p, { when }) } })`. Put the migration in its own commit, in the red phase. It has to be red-phase work: the specs stop compiling once green removes the old key. The 8 specs, all in `feature.spec.ts`:
  1. `'enableRowSelection blocks toggle() from adding a non-selectable row'` becomes `'selectable blocks toggle() from adding a non-selectable row'`
  2. `'enableRowSelection drops only the non-selectable ids from a select(ids) mixed array'` becomes `'selectable drops only the non-selectable ids from a select(ids) mixed array'`
  3. `'deselect() of an already-selected row is ungated even after the row becomes non-selectable'`: name kept. Swap its `Set` for a `signal` (see the third bullet).
  4. `'enableRowSelection gates the initialSelection seed'` becomes `'selectable gates the initialSelection seed'`
  5. `'enableRowSelection stays permissive for an id that resolves to no row (D8)'` becomes `'selectable stays permissive for an id that resolves to no row (D8)'`, using `when: () => false`
  6. `'a write fully blocked by enableRowSelection emits no selectionChanged'` becomes `'a write fully blocked by selectable emits no selectionChanged'`
  7. `'isSelectable(id) mirrors enableRowSelection, permissive for an unresolvable id (D8, D61)'` becomes `'isSelectable(id) mirrors selectable, permissive for an unresolvable id (D8, D61)'`
  8. `'D61: selectionStateOf(ids) matches select(ids) when the caller pre-filters with isSelectable'`: name kept, config swapped.
- Every other existing spec in `with-selection/` stays as it is, read-only. That includes the `enableMultiRowSelection` specs and `hiddenSelected`. The same goes for the `selectAllIds` calls in `with-tree/feature.spec.ts` and `with-grouping/feature.spec.ts`. Any input `selectAllIds` gains must already be on a full store, so those calls still compile.
- The migrated specs are red at the stub: the stubbed feature ignores `schema`, so `toggle(1)` still selects the row. They are the base case and go green first.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| D19 | `selectable(p, { when })` written in `withSelection({ schema })` gates id-adding writes | migrated specs 1 to 8, then A, B |
| D15 | Positive rule means "only when": several rules all must allow the row (AND); no rule means every row is allowed | A. The no-rule default is covered by the existing `withSelection()` specs |
| D22 | `enableRowSelection` is removed, no alias | Types phase (`@ts-expect-error`), plus the step's "no leftover old names" grep |
| D9 | Select-all and the header checkbox state ignore hidden rows | C. The header checkbox is a consumer recipe, `selectionStateOf(selectAllIds(t))`; see Not tested |
| D6/D9 | `hidden` only marks the row: it does not gate `select()` / `isSelectable()` | D |
| D21 | A selected row that becomes hidden stays in `selectedRows`, with no emission | E |
| D20 | `selectionReadonly` is a consumer custom key, not built in | untested: nothing is built (Done when / D20) |
| D13 | Rule state stays in selection | untested: structural, no observable behaviour beyond A and B |

## Stubs (red phase)
- `export function selectable<TRow>(path: RowPath<TRow>, opts: { when: (ctx: RowRuleContext<TRow>) => boolean }): void`: throws `not implemented: selectable`. Type names and the `when` ctx shape come from step 3 (see Open).
- `WithSelectionConfig<TRow>.schema?: (path: RowPath<TRow>) => void`: a type-only addition, ignored by the stubbed feature. `enableRowSelection` stays in the type until green removes it.

## Seams (red→green order; after the 8 migrated specs)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | Two `selectable` rules (`id !== 1`, `id !== 2`) → `select([1,2,3])` keeps `[3]` | `two selectable rules must both allow a row (AND)` | high/low | Reducing with OR or last-wins lets a forbidden row in. Red at stub. |
| B | `when` reads `locked` signal; row 1 selectable, then `locked.set(new Set([1]))` → `toggle(1)` selects nothing, `isSelectable(1)` false | `a selectable rule reading a signal re-evaluates after the signal changes` | high/high | Rule result cached per row at construction (new risk with the lazy per-row signal; the old predicate ran per call). Red at stub. |
| C | `withRowSchema` hides row 2 → `selectAllIds(store)` returns `[1, 3]` | `selectAllIds() leaves out rows marked hidden` | high/high | Select-all feeding a bulk action with rows the user cannot see. Red at stub (current code returns all of `rows()`). |
| D | Row 2 hidden → `isSelectable(2)` true and `select([2])` stores 2 | `a hidden row is still selectable by id` | low/low | "Ignore hidden" folded into the `isSelectable` gate instead of `selectAllIds`. **Green at red**: a guard, expected; don't report it as a defect. |
| E | `select([2])`, then the hidden rule turns true for row 2 → `selectedRows()` still has 2; `selectionChanged` emits nothing | `a selected row that becomes hidden stays selected and emits nothing (D21)` | high/low | A prune wired to `hidden` (e.g. through `onRowsRemoved`) silently drops user data. **Green at red**: a guard; the code agent must not add a prune. |

## Types phase (after green)
- `withSelection({ schema: (p) => expectTypeOf(p).toEqualTypeOf<RowPath<MockRow>>() })`: path row type is inferred from the data slot, never `any`.
- Inside `selectable(p, { when: (ctx) => … })`, the ctx row is `MockRow`: `when` reads typed row data (ADR-0018).
- `// @ts-expect-error` on `withSelection({ enableRowSelection: () => true })`: pins the D22 removal.
- `withSelection({ schema }, withComputed(...))` still contributes the derive member: the config+derive overload survives the new field.
- Only if step 3 gives each feature its own path type (Open 4): `// @ts-expect-error` on `selectable(p, …)` inside `withRowSchema`.
- Move the existing `describe('types')` block? No. It is read-only; the new file holds only new checks.

## Not tested
- Header checkbox "ignores hidden": it is `selectionStateOf(selectAllIds(t))`, so it fails on the same bug as C. That `selectionStateOf` ignores ids outside its argument is covered by `feature.spec.ts` — `'selectionStateOf(ids) returns none/some/all for the given id set, unaffected by ids outside it'`.
- No schema means every row is selectable: covered by `feature.spec.ts` — `'toggle(id) adds, toggling again removes, and repeated toggles alternate'`.
- `deselect` / `clearSelection` stay ungated: covered by migrated spec 3.
- `selectionReadonly` (D20): nothing is built, and an absence cannot fail a logic test.
- A `when` callback that throws (ADR-0014 degrade + report): owned by step 2/3's rule evaluation; `selectable` adds no wrap of its own.
- `enableMultiRowSelection` behaviour: unchanged, covered by its existing specs.
- O(1) rule lookup in place of `rows().find`: a cost change, not behaviour.
- Stories, docs and `selection.md` text: not logic.

## Open
1. **How `selectAllIds` reads `hidden`.** Its input is `Pick<TableStore, 'rows' | 'value' | 'trackBy'>` over plain `TRow[]`, but `hidden` lives in step 2's per-`RowId` slot. It needs one more core member in the `Pick`, and the member name comes from step 2. Seam C's call shape depends on this; the signature can't be decided from the outline.
2. **What `selectAllIds(t, { includeHidden: true })` means now.** Today it means "include filtered-out rows" (`value()`). Row `hidden` (D6) is a second meaning of "hidden", and D6 says docs must keep it apart from the collapsed-row meaning (ADR-0017). Decide: does `includeHidden: true` also include hidden-marked rows? Recommend yes, because "every row" is the documented promise. The cost is an option name that now covers two concepts, so consider a rename before release (nothing is released, D23). No seam is planned until this is decided.
3. **`RowPath` / `RowRuleContext` names and the `when` ctx shape** come from step 3. The stub signature follows whatever step 3 lands.
4. **Is `selectable` inside `withRowSchema` a type error?** D19 says no dev-mode error is needed because a feature rule "cannot be written without its feature". That only holds if step 3 gives each feature's schema its own path type. If it doesn't, nothing stops the misuse.
5. **The Files list is short.** "No leftover old names" also needs `libs/table/src/index.ts` (export `selectable`), the `feature.spec.ts` migration above, `libs/table/src/stories/selection/multi-selection/multi-selection-story-host.component.ts` (line 36, plus the comment at line 48), and the comments in `libs/table/src/stories/selection/fixtures/schema.ts` / `types.ts`. Add these to step 6, or confirm they belong to step 8/9.
