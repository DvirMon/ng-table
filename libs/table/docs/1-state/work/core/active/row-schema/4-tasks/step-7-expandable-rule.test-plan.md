# Step 7 test plan — expandable rule, remove isExpandable

Step: [step-7-expandable-rule.plan.md](step-7-expandable-rule.plan.md) · Spec: `libs/table/src/api/features/with-expansion.spec.ts` (seams A–E), `libs/table/src/api/features/with-tree/feature.spec.ts` (seams F–I)

## Harness
- Build hidden rows with the real `withRowSchema<Row>((p) => hidden(p, { when }))` from step 3, composed beside `withExpansion` / `withTree`. Never mock or stub the engine's `hidden` slot. The seams test how expansion reads that slot.
- Tree seams use `makeFlatRows()` / `FlatRow` from `table.mock.ts` (r1 → c1 → g1, r1 → c2, r2 leaf), with `withTree({ parentId: (row) => row.parentId, schema })`. Panel seams use the `t1…` fixture that `with-expansion.spec.ts` already has. Add no inline fixtures.
- `createTable()` needs an injection context: use the spec's own `inContext()` / `TestBed.runInInjectionContext`. After a `data.update(...)`, call `TestBed.tick()` before you read `renderRows()`.
- Panel `expand()` reads `rows()`. Hidden rows stay in `rows()` (D6), so a hidden row in the fixture is a real case, not a filtered-out one.
- A tree `when` must be read inside the `'tree'` stage, not in the factory body. A rule built in the factory would see stale rows after a data change, and seam F's lazy-row variant catches that.
- D22 changes the existing tests below. Each change is an API migration that D22 already approved. Do each one in its own commit, before the green code, and write the old and new config in the commit body:
  - `with-tree/feature.spec.ts:739` 'E — isExpandable decides hasChildren — …': `isExpandable: (row) => row.id === 'lazy'` becomes `schema: (p) => expandable(p, { when: ({ value }) => value().id === 'lazy' })`. The assertions stay the same. New name: 'E — expandable decides hasChildren — …'.
  - `:1693` 'a throwing isExpandable degrades to false — …': the config becomes a `when` that throws. `hasChildren: false` and one report stay. `toContain('isExpandable')` depends on the Open item about the error message.
  - `:1714` 'a parentId and isExpandable that both throw report twice …': the config becomes a `when` that throws. The count of 2 stays only if the rule reports separately from `parentId` (same Open item).
  - Name or comment only, no behaviour change: `:183` '… with no isExpandable filter …' and its comment at `:192`; `:1735` 'the default isExpandable produces no second report …'. The Done-when check "no leftover old names" finds these. Rename them to say `expandable`.
  - `with-expansion.spec.ts`: nothing uses a removed option, so no migration.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| X1 | `expandable(p, { when })` in `withExpansion({ schema })` limits which rows the panel's `expand()` opens | A |
| X2 | Several `expandable` rules must all allow (AND) | B |
| X3 | Panel `expand()` with no ids skips hidden rows (D9) | C |
| X4 | Explicit `expand(ids)` is not filtered by the rule (outline: only "no ids" skips) | D (panel). Tree: covered by `feature.spec.ts` — 'expand(ids) adds exactly those ids …' |
| X5 | No rule: panel opens every row; tree uses structural `hasChildren` | covered by 'expand() with no ids expands every row in rows() …' and tree 'hasChildren is true only for rows with a non-empty children array …' |
| X6 | Tree rule decides `hasChildren`, so the chevron shows only on expandable rows | F, plus the migrated test E (lazy row) |
| X7 | Tree `expand()` with no ids skips rows that cannot expand | G |
| X8 | Tree `expand()` with no ids skips hidden rows (D9) | H |
| X9 | Tree `state()` agrees with what `expand()` opens | I (waits on Open: does state() ignore hidden rows) |
| X10 | A throwing `when` degrades to "cannot expand" and reports once (ADR-0014) | migrated `:1693` / `:1714` |
| X11 | `isExpandable` is removed, with no alias (D22) | Types phase `@ts-expect-error` |
| X12 | Panel chevron only on expandable rows (ADR-0032) | untested. The panel toggle directive is not in this step's files (see Open) |

## Stubs (red phase)
- `expandable<TRow>(path: RowPath<TRow>, options: { when: (ctx: RowRuleContext<TRow>) => boolean }): void` — throws `not implemented: expandable`. `RowPath` / `RowRuleContext` are whatever step 3 exports; see Open for the names and for which file holds this function.
- Type-only, no throw: `schema?: (p: RowPath<TRow>) => void` on `WithExpansionConfig<TRow>` and on `WithTreeConfig<TRow>`. Without it the red-phase specs do not compile. Remove `isExpandable` from `WithTreeConfig` in the same change.

## Seams (red→green order; panel A–E, then tree F–I; I after G and H)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | panel rule `when: value().id !== 't2'`, `expand()` → `expansion()` has every row except t2; `changed.added` leaves out t2 | expand() with no ids opens only rows the expandable rule allows | high/high | `expand()` still maps all of `rows()`; the wrong ids reach `changed` and the consumer's saved state. Red: stub throws |
| B | two `expandable` calls, t2 passes one only → t2 not opened | several expandable rules must all allow a row — one false rule blocks it | low/low | key built with an OR (or last-wins) reducer. Red: stub |
| C | `withRowSchema` hides t2, no expandable rule, `expand()` → t2 stays closed | expand() with no ids skips hidden rows | high/high | `rows()` still includes hidden rows (D6), so a missing filter opens them. Red: assertion fails on today's code |
| D | rule excludes t2, `expand(['t2'])` → t2 open | expand(ids) opens the named ids even when the rule rejects them | high/low | filter put in the shared write funnel, which silently drops ids on `set()` / restore. Red only through the stub; today's code already passes the assertion |
| E | `multi: false`, t3 (last row) hidden, `expand()` → only the last eligible row is open | single-open expand() with no ids keeps the last expandable, non-hidden row | low/low | trim runs before the skip, so nothing opens or a hidden row opens. Red: assertion |
| F | tree rule `when: value().id !== 'r1'` → r1 `hasChildren: false` though it has children; c1 still `true` | expandable rule decides hasChildren — a parent the rule rejects renders no toggle | low/high | stage still uses the `childIdsByParent` default when a rule exists, or still reads the removed `isExpandable`. Red: stub |
| G | same rule, `tree.expand()` → open set `{c1}`, no r1 | tree expand() with no ids opens only rows the expandable rule allows | high/high | `discoverExpandableIdsFlat` not moved to the rule, so stage and discovery disagree. Red: stub |
| H | `withRowSchema` hides c1, `tree.expand()` → r1 open, c1 closed | tree expand() with no ids skips hidden rows | high/high | discovery scans `rows()`, which keeps hidden rows. Red: assertion |
| I | c1 hidden, `tree.expand()` → `state()` is `'all'` and c1 closed | state() reads all after expand() with no ids skips a hidden row | low/high | `createStateComputed` counts hidden rows that `expand()` skipped, so state() reads `'some'` for good. Red: the closed-c1 assertion fails on today's code |

## Types phase (after green)
Put these in `with-expansion.types.spec.ts` and `with-tree/feature.types.spec.ts` (both new; siblings `with-sorting` / `with-grouping` use the same layout):
- `withExpansion({ schema: (p) => expandable(p, { when: ({ value }) => … }) })` inside `createTable` over `Order` gives `expectTypeOf(value()).toEqualTypeOf<Order>()`, with the row type taken from `RowOf<In>`, never written at the call site.
- `// @ts-expect-error` on `value().notAField` in both features' schema callbacks.
- `// @ts-expect-error` on `withTree({ isExpandable: () => true })`. Pins D22: the removed key is rejected, with no alias.
- `withExpansion()` and `withExpansion({ multi: false })` still compile with no type argument, so the generic config needs a default.

## Not tested
- Rule re-evaluates when row data changes. Step 2 owns this (one signal per row, ADR-0031). The migrated lazy-row test E covers the tree end.
- Where the `expandable` path type is exposed. Step 3's types phase owns it (D19).
- `toggle(id)` / `set(ids)` on a non-expandable row. Not decided: D12 limits only `expand()` with no ids. D covers `expand(ids)`.
- Tree-row directive `data-expandable` / `aria-expanded` / arrow keys on a non-expandable row. Covered by `ngp-table-tree-row.directive.spec.ts` — 'omits data-expandable when hasChildren is %s' and 'omits aria-expanded on a leaf row when hasChildren is %s', as long as the directive keeps reading `hasChildren`.
- Renaming the internal `isExpandable` names in `ngp-table-tree-row.directive.ts`, `tree-row-keys.ts` and `ngp-table-cell.directive.ts`. A refactor with no behaviour change; the existing directive specs cover it.
- Rule on a collapse-only `withTree()` (no `parentId`). No stage runs and discovery returns `[]` by design. Covered by '… collapse-only over the flat fixture …'.
- Panel and tree composed together, panel never reveals children. Covered by 'opening a panel never reveals children …'.

## Open
- **Tree rule: override or AND with the structure?** `isExpandable` overrode the structural default (lazy rows), but ADR-0032 says "no rule means every row is allowed". Recommend: no rule means structural `hasChildren`; a declared rule replaces it, 1:1 with `isExpandable`. That keeps the migrated lazy test E green, and seams F and G assume it. An AND reading breaks test E.
- **One shared key or two?** Can `withExpansion` and `withTree` share one `expandable` key? If they do, a tree rule also limits the panel's `expand()`. D13 says each feature owns its state. Recommend one key per feature, so the same `expandable` function writes into whichever schema it is called in. If the user picks one shared key, add a seam: "a tree expandable rule does not limit the panel".
- **Who guards a throwing `when`, and what does the message say?** Step 2's engine may guard rules generically, or step 7 may keep its own per-evaluation guard (today's `guardIsExpandable` in `nest.ts`). This decides what replaces `toContain('isExpandable')` at `:1711`, and whether the count of 2 at `:1732` stays.
- **Does tree `state()` ignore hidden rows?** D9 lists only `expand()`. Without it, `expand()` then `state()` reads `'some'` for good while a hidden row exists. Recommend yes, the same way the select-all header checkbox ignores hidden rows. Seam I depends on this.
- **`expand(undefined, { includeHidden: true })` on the tree.** `includeHidden` means filtered-out rows (ADR-0017), not D6 hidden. Does it also bring back rule-hidden rows? Recommend no: keep the two "hidden" meanings apart, and rename later if needed.
- **Panel chevron (ADR-0032).** The panel toggle is a consumer `<button ngpTablePanelToggle>`, and the directive can't remove it. `ngp-table-panel-toggle.directive.ts` is not in this step's files. Decide: (a) add it to step 7, so `toggle()` does nothing and a `data-*` / `disabled` hook is written on rows that can't expand; or (b) document that the consumer wraps the button in `@if (row.expandable())`. Either way, it is not clear what object `row.expandable()` is read from (step 2 only names `row.hidden()` / `row.meta(KEY)()`).
- **Not decidable from the outline:** the names `RowPath` / `RowRuleContext` (step 3), and the file that holds `expandable`. Both features use it, and neither `with-expansion.ts` nor `with-tree/` is clearly its home. Candidate: `api/features/expansion/rules.ts`, which is not in the step's files.
