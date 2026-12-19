# Step 1 test plan — Rename column visible to hidden

Step: [step-1-column-hidden-rename.plan.md](step-1-column-hidden-rename.plan.md) · Spec: `libs/table/src/engine/columns.spec.ts` (seam A), `libs/table/src/engine/columns-schema/wire-columns-schema.spec.ts` (seam B)

## Harness
- Existing specs are the contract. D18/D23 approve only one change to them: the rename. Old behaviour: rules AND on `visible`. New behaviour: rules OR on `hidden`. The outcome stays the same ("Behavior is unchanged", D18). So every renamed assertion must flip its boolean.
  - `when: () => X` becomes `when: () => !X`.
  - `toBe(true)` on `.visible` becomes `toBe(false)` on `.hidden`.
  - In the `visibleAsync` tests: `onError: () => false` becomes `onError: () => true`. `onSuccess: (r) => r` becomes `(r) => !r`, or invert the `resolve(...)` values instead. Pick one style per file.
  - A rename that only changes names and keeps the booleans compiles and fails, or worse, passes for the wrong reason.
- Renamed existing tests. Rename them, flip the booleans, keep the intent, and put them in their own commit, apart from the code:
  - `engine/columns.spec.ts`:
    - `resolveColumnDefs`: 'fills every optional field…' now expects `hidden` `false`. This test is the default-flip check. 'keeps explicitly provided values' uses `hidden: true`.
    - 'column visibility' describe becomes 'column hidden'.
    - `selectRenderColumns` 'returns [] when every column is hidden' uses `hidden: true`.
    - `foldColumnRules`: 'ANDs multiple resolved rules on the same column' becomes 'ORs multiple resolved rules on the same column', with `[false, true]` giving `true`. This test is the AND-to-OR check. `visibleRule` becomes `hiddenRule`, `VISIBLE` becomes `HIDDEN`, and 'folds visible and meta…' becomes 'folds hidden and meta…'.
  - `engine/columns-schema/wire-columns-schema.spec.ts`:
    - 'applies a reactive visible rule…' becomes '…hidden rule…'.
    - 'combines multiple visible rules… via the `and` reducer' becomes '…hidden rules… via the `or` reducer'.
    - The three `visibleAsync …` tests become `hiddenAsync …`. They are the `onError` check.
    - The two D2 tests and the D5, D8 and D9 tests get flipped booleans.
    - `stateOf`: the key list becomes `['hidden', 'label', 'meta']`. The `?.visible ?? true` fallback in the parity test becomes `?.hidden ?? false`.
  - `mutations/update-columns.spec.ts`: covers `toggleColumnVisibility` and `setColumns`. Its final name is in Open.
  - `columns-schema/schema.spec.ts`, `api/create-columns.spec.ts`, `api/create-table.spec.ts`, `api/features/compose-features.spec.ts` (imports `VISIBLE`): rename and flip.
  - Literal-only renames (`visible: true|false` in fixtures and `it` names): `with-filtering/feature.spec.ts`, `with-sorting/feature.spec.ts`, `directives/ngp-table.directive.spec.ts`, `engine/cells.spec.ts`, `engine/compose-table.spec.ts`, `engine/core.spec.ts`, `engine/filters/build.spec.ts`, `engine/grouping/clusters.spec.ts`. A literal `visible: true` becomes `hidden: false`.
  - Type specs: `api/create-columns.types.spec.ts` and `mutations/update-columns.types.spec.ts`, literals only.
  - Not part of this rename: `flattenVisible`, "visible rows" and `visibleColumns`-style prose mean row or render visibility. Leave them alone.
- `wire-columns-schema.spec.ts` builds stores with `TestBed.runInInjectionContext` and drives async with `makeControllableResource`. Reuse both. Don't mock `metadataAsync`.
- `columns()` is a lazy computed. Seam B has to read `store.columns()` for its `when` to run, as the existing `stateOf` key test does.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| R1 | `ColumnDef.hidden` and the input `hidden` replace `visible`; default `false` (D18) | renamed `resolveColumnDefs` 'fills every optional field…' |
| R2 | Several `hidden()` rules on one column combine with OR; a resolved result replaces the base flag (D18) | A, plus the renamed 'ORs multiple resolved rules…' |
| R3 | `hiddenAsync` `onError` decides `hidden` on loader error (D18) | renamed `hiddenAsync` tests ×3 (see Not tested) |
| R4 | `setColumnVisible` becomes `setColumnHidden` (D18) | renamed 'column hidden' describe; toggle name is in Open |
| R5 | `stateOf` returns `{ hidden, label, meta }` (D18) | B, plus the renamed `stateOf` tests |
| R6 | No aliases, no leftover old names (D23, Done when) | Types phase for the column input; the rest is a grep, not a test |
| R7 | Stories and `docs/1-state/columns.md` updated (D23) | not logic; `nx run shared-table:typecheck` covers the story templates |

## Stubs (red phase)
- `export function hidden<TRow, K extends string>(path: ColumnHandle<TRow, K>, hidden: { when: (ctx: ColumnRuleContext<TRow>) => boolean }): void` in `columns-schema/rules.ts` — throws `not implemented`
- `export interface HiddenAsyncOpts<TRow, TParams, TResult>`: same shape as `VisibleAsyncOpts`; type only.
- `export function hiddenAsync<TRow, K extends string, TParams, TResult>(path: ColumnHandle<TRow, K>, opts: HiddenAsyncOpts<TRow, TParams, TResult>): void` — throws `not implemented`
- `export function setColumnHidden<TRow>(columns: ColumnDef<TRow>[], id: string, hidden: boolean): ColumnDef<TRow>[]` in `engine/columns.ts` — throws `not implemented`
- `export const HIDDEN: ColumnMetaKey<boolean>` in `engine/columns.ts`. It is a constant, so it needs a real value, not a throw.
- Field renames in `api/types.ts` (`ColumnDef.hidden`, the two input `hidden?`) and in `columns-schema/types.ts` (`stateOf`'s `Pick<…, 'hidden' | 'label' | 'meta'>`). These can't be stubbed (see Open).

## Seams (red→green order; A, then B)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | Base column `hidden: true`, two resolved `HIDDEN` entries both `false` → folded `hidden` is `false` | `lets resolved rules replace the base hidden flag when every rule says false` | high/high | Two bugs. (1) The base flag is ORed into the result (`column.hidden \|\| some(...)`), so a column that should show stays hidden. (2) Any resolved entry is treated as hidden. The renamed tests use only one direction (base false, rule true), so they miss both. Red: fails, because the field is `undefined` before green. |
| B | Rule reads `ctx.stateOf(path.name)` after `setColumns` drops `name` → `hidden` is `false` | `stateOf reads hidden: false for a declared column dropped by setColumns` | high/low | The fallback in `wire-columns-schema.ts` copied as `column?.hidden ?? true`, which hides every column that depends on a dropped one. This is the likeliest slip in a find-and-replace. No existing test reaches that fallback. Red: fails on `undefined`. |

## Types phase (after green)
- `// @ts-expect-error` on `col('x', { visible: false })` in `api/create-columns.types.spec.ts`. Pins that the column input has no `visible` alias (D23).
- `expectTypeOf<ReturnType<ColumnRuleContext<Row>['stateOf']>>().toHaveProperty('hidden').toEqualTypeOf<boolean>()`, plus `// @ts-expect-error` on reading `.visible`. Pins the inferred `stateOf` shape.

## Not tested
- Default flip on `resolveColumnDefs`: covered by renamed `engine/columns.spec.ts` — 'fills every optional field from the id and index' (`hidden` `false`).
- AND-to-OR combine: covered by renamed `engine/columns.spec.ts` — 'ORs multiple resolved rules on the same column', and by `wire-columns-schema.spec.ts` — 'combines multiple hidden rules on the same column via the `or` reducer'. Seam A covers the remaining direction.
- `hiddenAsync` `onError`: covered by renamed `wire-columns-schema.spec.ts` — 'hiddenAsync applies onError on failure when provided' and '…again on a second consecutive failure'. `hiddenAsync` passes straight through to `metadataAsync`, and this step doesn't change that code. A new test would fail on the same bug as the renamed ones.
- Mixed sync rule plus failed async rule combining with OR: fails on the same bug as the renamed OR test, because the fold doesn't care where an entry came from.
- `selectRenderColumns` filtering on `!hidden`: covered by renamed 'returns [] when every column is hidden'. `hidden` is always resolved, so `=== false` and `!hidden` can't differ.
- `index.ts` exports, comments and JSDoc: these are wiring. A grep checks them (Done when), not a test.
- Stories and `columns.md`: templates and docs. `nx run shared-table:typecheck` catches template bindings.

## Open
- Decide: red-phase compile. Renaming the fields in `api/types.ts` breaks the lib until green, and the field can't be stubbed. That conflicts with test-first rule 3: "Typecheck through the spec config. It must pass." Recommend: the red stubs include the type-only field renames, and the spec typecheck gate moves to after green for this step only. Vitest strips types, so red still fails at runtime on assertions. The other choice is test-after ordering for the renamed specs, with only A and B written first.
- Decide: the public mutation `toggleColumnVisibility` (`mutations/update-columns.ts`) and the engine `toggleColumnVisible`. D18 names only `setColumnVisible`, which is engine-internal and not public. Recommend `toggleColumnHidden` for both, to follow "no leftover old names" (D23). Its behaviour, a flip, stays the same.
- The outline's file list leaves out files that must change to meet "no leftover old names":
  - `src/index.ts` (exports `visible`, `visibleAsync`)
  - `mutations/update-columns.ts`
  - `engine/columns-schema/wire-columns-schema.ts` (the `stateOf` fallback)
  - `columns-schema/types.ts`
  - comments in `columns-schema/metadata.ts`, `api/create-columns.ts` and `engine/columns-schema/wiring.ts`
  - `docs/2-columns/reference/column-metadata.md`, cited from `rules.ts`
  - the 17 spec files listed under Harness
