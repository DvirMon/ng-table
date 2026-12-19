# Step 2 test plan — Row rule state in the engine

Step: [step-2-row-rule-state.plan.md](step-2-row-rule-state.plan.md) · Spec: `libs/table/src/engine/row-rules/state.spec.ts` (seams A–E). Seam F goes in `libs/table/src/api/create-table.spec.ts`. Seam G goes in `libs/table/src/api/features/compose-features.spec.ts`. Both sit beside their existing per-key precedents.

## Harness
- `composeTable` must run inside `TestBed.runInInjectionContext(...)`, as `compose-table.spec.ts:72` does. A bare call fails on `inject(DestroyRef)` and on `effect()`.
- Contribute rule state with a feature literal written in the test that returns the new spec slot. Do not use `withRowSchema`: it arrives in step 3, so this step cannot depend on it.
- Never mock `signal` or `computed`. Count rule calls with a `vi.fn` rule. Spy on `console.error` with `vi.spyOn` and restore it in `afterEach`.
- Take row data from `table.mock.ts`. `core.spec.ts` defines its rows inline, but that is not precedent (lib CLAUDE.md §Testing).
- Read `renderRows()` again after every write. A row object is rebuilt on every pass, so a reference captured before the write is stale by design.
- Seam F copies the shape of `create-table.spec.ts` — 'keeps the feature's own parentLink when it has a derive block'. Seam G copies the composeFeatures `contextRows` forwarding cases.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| D1 | Rule state is a signal on the render row: `row.hidden()` | A, B |
| D4 | A custom key is read through the key: `row.meta(KEY)()` | A, C |
| R1 | Each key merges several writers with its own commutative reducer (ADR-0031) | C |
| R2 | A node is created lazily and kept by `RowId` across `renderRows` passes (ADR-0031) | D covers that the kept node follows new data. Keeping the same node across passes and lazy creation are over budget (see Not tested). |
| R3 | A node is released when its row leaves `data` (ADR-0031) | Open: release timing is undecided |
| D6 | `hidden` only marks the row; the row stays in `renderRows()` | B |
| D9 | `hidden` is an engine slot that defaults to false with no contributor; the derive-block guard and forwarding cover it | A, F, G; the derive-block guard test is over budget |
| D10 | `attr` is opted in at key creation; a name that clashes with a library attribute is refused | E; the type restriction goes in the Types phase. Writing the attribute belongs to step 4. |
| E1 | A rule that throws degrades and reports, and never throws (ADR-0014 consumer-callback policy) | H |
| N1 | `RenderNode`'s Omit list blocks stages from setting the new engine-stamped fields | Types phase |

## Stubs (red phase)
- `createRowMetaKey<T>(opts?: { attr?: string }): RowMetaKey<T>` — throws `not implemented` (call shape from D10)
- `createRowMetaKey<T>(reducer: RowMetaReducer<T>, opts?: { attr?: string }): RowMetaKey<T>` — throws `not implemented`
- `or(): RowMetaReducer<boolean>` — throws `not implemented`
- `RenderRow.hidden: Signal<boolean>` and `RenderRow.meta<T>(key: RowMetaKey<T>): Signal<T | undefined>` — the type fields land at red. `core.ts` stamps both with functions that throw `not implemented`, so the specs compile and fail.
- The new `TableFeatureSpec` slot — its name and entry shape are not decidable (see Open). The red phase cannot start until this is settled.

## Seams (red→green order; A first; B–D, F, G each build on A; E has no dependency)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | No feature contributes the slot → every row's `hidden()` is `false` and `meta(OR_KEY)()` is `false` | defaults hidden to false and a key to its reducer identity when nothing contributes | high/high | A row with no `hidden` function, or `undefined` in place of `false`. Every table without `withRowSchema` would then crash the readers added in steps 4–7. Red at stub. |
| B | One `hidden` writer matching `r2` → only `r2.hidden()` is true, and `r2` stays in `renderRows()` | marks only the matching row hidden and keeps it in renderRows | high/high | The rule applied to every row, or hidden rows filtered out of `renderRows()` (D6). |
| C | Two features write one `or()` key, for `r1` and for `r2` → both true; swapping the two features gives the same result | merges several writers of one key with its reducer, independent of feature order | high/high | Last writer wins, or only the first contributor is kept. Shows up only with 2+ writers. |
| D | Read `r1.hidden()`, then `value.update` replaces `r1` with data that flips the rule → `hidden()` follows | re-evaluates a kept row node when that row's data changes | high/high | A node kept by id that holds on to the first data object, so the value stays stale after any row edit. This is the main risk of keeping nodes by id. |
| E | `createRowMetaKey({ attr: 'hidden' })`, then `'row-kind'`, then `'depth'` → each throws, naming the attribute | refuses an attr name that clashes with a library attribute | high/low | A custom key overwriting `data-hidden` or `data-depth`, which breaks the library's own CSS hooks and can hide rows. |
| F | `createTableFeature(factory, derive)`: the factory contributes the slot → rule state still applies. The derive block contributes it → throws `may only contribute members, but it declared <slot>` | keeps the feature's own row rule slot when it has a derive block | high/low | `mergeDerivedSpec` lists every key it forwards, so a slot it does not list is dropped silently. The second assertion catches a slot missing from `PIPELINE_BEHAVIOR_KEYS`. |
| G | `composeFeatures(a, b)`: both inner features write one `or()` key → both writers apply | forwards row rule slots from every inner feature | high/low | `composeFeatures` builds its output one key at a time, so the slot is dropped, or one inner writer overwrites the other. |
| H | A rule throws on `r2` → reading `renderRows()` and `r2.hidden()` does not throw, `r2.hidden()` is `false`, `r1` is unaffected, `console.error` names the rule | degrades a throwing rule to the default and reports it | high/low | One bad record blanks the table, or the fallback hides the row (hiding data is the direction you cannot recover from). |

## Types phase (after green)
- `expectTypeOf(row.hidden).toEqualTypeOf<Signal<boolean>>()` — `hidden` is a boolean signal, never optional.
- `expectTypeOf(row.meta(createRowMetaKey<string>())).toEqualTypeOf<Signal<string | undefined>>()` — `meta` infers the key's `T`. Whether `undefined` is included follows the answer to Open item 3.
- `// @ts-expect-error` on `createRowMetaKey<Date>({ attr: 'x' })` — `attr` is allowed only for string, number or boolean values (D10).
- `createRowMetaKey<boolean>(or(), { attr: 'locked' })` compiles; `// @ts-expect-error` on `createRowMetaKey<string>(or())` — the reducer's type pins the key's value type.
- `// @ts-expect-error` on a `RenderNode` literal that sets `hidden` or `meta`, in `engine/render-stages.types.spec.ts` — the Omit list is extended.

## Not tested
- Each reducer on its own (`and`, `min`, `max`, `list`) — a one-line fold, so its test would only re-check `Math.min`. Seam C covers the merge path.
- The four library readers of `hidden` (D9: keyboard, select-all, `expand()`, `aria-rowcount`) — owned by steps 5–7.
- Writing `data-*` and never writing `aria-*` (D10, ADR-0029) — directive behaviour, step 4.
- A synthesized group row (`data === null`) gets defaults and its rule is never called — over budget, damage low (seam H already degrades the crash), likelihood high. Open item 5 must be decided first.
- Same `hidden` signal reference, and the rule called once, across a `renderRows` pass with no data change — over budget, damage low (values are still correct, only extra work), likelihood high.
- Lazy creation: no rule call before the first read, and reading `r1` does not evaluate `r2` — over budget, damage low (cost only), likelihood high.
- A derive block that declares the slot throws, as a test of its own — over budget, damage low, likelihood low. Its assertion is folded into seam F.

## Open
1. The slot name and entry shape on `TableFeatureSpec` are undecided. Options: a `hidden` key, one list of `{ key, rule }` entries, or `hidden` as an internal built-in key so that `row.hidden()` equals `row.meta(HIDDEN)()`. Every seam's test feature, and seams F and G, need this. The outline names the slot only as "an engine slot".
2. It is not clear what `metadata` means in this step. `metadata` is already public for columns (`libs/table/src/index.ts:78`, `columns-schema/metadata.ts:29`). The row form `metadata(p, KEY, fn)` needs `RowPath`, which arrives in step 3. Is step 2's `metadata` an engine-internal writer, or a second exported `metadata` that clashes at the barrel?
3. Several things about keys are undecided:
   - The type names (`RowMetaKey<T>` and `RowMetaReducer<T>` here follow the `ColumnMetaKey<T>` precedent).
   - What a key created without a reducer returns when nothing writes it (`undefined`?).
   - How two writers merge on a key that has no reducer. Last-writer-wins is not commutative, so it conflicts with ADR-0020 §137.
4. The step's file list is missing four files the Do needs:
   - `engine/core.ts`: `renderRows` stamps `hidden` and `meta`.
   - `engine/compose-table.ts`: the fold collects the slot.
   - `api/create-table-feature.ts`: `PIPELINE_BEHAVIOR_KEYS` is defined here (line 62), not in `slots.ts`, and `mergeDerivedSpec` forwards keys one by one.
   - `api/features/compose-features.ts`: it also forwards keys one by one.
5. Synthesized rows (`data === null`): are rules skipped so the row gets defaults, or do rules run with `ctx.value()` returning `null`?
6. ADR-0014 says to report "once per callback per evaluation". With per-row lazy nodes there is no single evaluation to group reports under. What is the unit for de-duplicating reports? Seam H asserts that a report happens, not how many.
7. Release timing for nodes of removed rows is still open in ADR-0031. It has no observable public effect, so it gets no seam until the release trigger is chosen (the `indexById` diff effect, or on read).
8. Two keys asking for the same `attr` name is still open in ADR-0031. Should the clash check in seam E be gated by `ngDevMode`? `createRowMetaKey` runs at module level, outside any table's construction.
