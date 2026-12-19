# Step 3 test plan — Feature schema plumbing, withRowSchema, hidden rule

Step: [step-3-feature-schema-and-hidden.plan.md](step-3-feature-schema-and-hidden.plan.md) · Spec: `libs/table/src/api/features/with-row-schema.spec.ts` (seam H goes in `libs/table/src/api/create-table.spec.ts`, next to the existing derive-block tests)

## Harness
- `createTable()` needs an injection context. Copy the `inContext` helper (`TestBed.runInInjectionContext`) from `with-expansion.spec.ts`.
- Columns: `createColumns(noData<Row>(), (col) => [col('name'), col('status')])`. Rows: `makeStatusRows()` from `table.mock.ts`. It returns a fresh array each call and holds r1 `active`, r2 and r3 `idle`. Do not write fixtures inline.
- Drive every seam through `createTable(signal(rows), { trackBy: 'id', columns }, withRowSchema(...))`, then read `store.rows()` and `row.hidden()` / `row.meta(KEY)()`. Do not mock the row-rule state from step 2. Do not call the recorder directly. The seams check the wiring between this step and step 2's engine.
- Find a row by id in `rows()`, never by index. Index order hides a row that was dropped.
- Reactivity seams (B, C): write the signal, then read again. No `TestBed.flushEffects` needed, because the state is computed, not an effect.
- Seam F: `vi.spyOn(console, 'error').mockImplementation(() => {})`, restored in `afterEach`.

## Coverage
| Id | Behaviour | Seam, or why untested |
|---|---|---|
| D2-hidden | `withRowSchema` + `hidden(p, { when })` marks the rows that match | A |
| D6 | A hidden row is only marked. It stays in `rows()` | A (its lookup goes through `rows()`) |
| R3 | `when` gets the one row as `({ value }) => value()` (ADR-0027 amendment, Rule 3) | A; its type is in the Types phase |
| D18 | Several `hidden` rules combine with OR | B |
| ADR-0031 reactive | Rule state follows signals and data that change | C, D |
| D2-metadata | `metadata(p, KEY, logic)` inside `withRowSchema` → `row.meta(KEY)()` | E |
| ADR-0014 | A `when` that throws never takes the table down and never hides data | F |
| ADR-0031 writers | Several writers per key are allowed, across features | G |
| Plumbing | The feature's row rules survive `createTableFeature`'s derive merge | H |
| D5 | The path is the whole row. It has no child field paths | Types phase |
| D19 | The path type exists only inside a feature's `schema` callback | Types phase (the handle can't be obtained or faked outside it) |
| Done when | typecheck / typecheck-spec clean, no old names | not a test: a step acceptance check |

## Stubs (red phase)
- `withRowSchema<In extends Shape>(schema: RowSchemaFn<RowOf<In>>): Feature<In, {}>`, in `api/features/with-row-schema.ts`. Throws `not implemented`. This is a candidate signature (see Open).
- `hidden<TRow>(path: RowPath<TRow>, opts: { when: (ctx: RowRuleContext<TRow>) => boolean }): void`. Throws `not implemented`. Which file it lives in depends on Open item 1.
- `RowPath<TRow>` and `RowSchemaFn<TRow>` are types only, so they need no stub body. `metadata` and `createRowMetaKey` come from step 2.

## Seams (red→green order; A first; B–D build on A; E, F, G come after A in any order; H stands alone)
| | Input → result | `it('<name>')` | Risk dmg/lik | Catches |
|---|---|---|---|---|
| A | `hidden(p, { when: ({ value }) => value().status === 'idle' })` → r2 and r3 have `hidden() === true`, r1 has `false`, and `rows()` still holds all 3 | marks rows whose when returns true and keeps them in rows() | high/high | The rule is not wired, `when` gets the wrong subject, or hidden rows are dropped from `rows()` (D6). Red at stub. |
| B | Two rules, `status === 'idle'` and `name === 'Ann'` → all 3 rows hidden | combines several hidden rules with OR | high/high | The last rule wins, or the rules combine with AND. Either one shows rows the consumer hid. Red at stub. |
| C | `when` also reads `showIdle = signal(false)` → r2 is hidden. After `showIdle.set(true)`, r2 `hidden() === false` | re-evaluates hidden when a signal read in when changes | high/high | The rule result is cached once per row and never tracks its dependencies. Red at stub. |
| D | `data.set([...])` with r1 replaced by `{ ...r1, status: 'idle' }`, same id → r1 `hidden() === true` | re-evaluates hidden when a row with the same id gets new data | high/high | The node kept by `RowId` holds on to the old row object. After a refetch the state is stale. Red at stub. |
| E | `const TIER = createRowMetaKey<string>()`, then `metadata(p, TIER, (ctx) => ctx.value().status)` → r1 `meta(TIER)() === 'active'`, r2 `'idle'` | exposes a metadata value per row through row.meta(key) | high/high | `metadata` is not recorded through `withRowSchema`, or the logic is evaluated once for the whole table instead of once per row. Red at stub. |
| F | `when` throws for r2 only → r2 `hidden() === false`, r1 and r3 resolve normally, `console.error` called | treats a throwing hidden rule as not hidden and reports it | high/low | A consumer callback takes the table down, or the failure hides the row (ADR-0014: hiding data is the unrecoverable direction). Red at stub. |
| G | Two `withRowSchema(...)` features in one `createTable`, one hides `idle` and one hides `Ann` → no throw, all 3 hidden | combines hidden rules from two withRowSchema features | high/low | The row-rule slot is claimed like a stage and the second feature throws, or the second writer replaces the first. Red at stub. |
| H | A `createTableFeature(factory, derive)` whose factory declares row rules → the rules still apply on the composed table | keeps a feature's row rules when it has a trailing derive block | high/high | `mergeDerivedSpec` never copies the new spec key. The rules of any feature with a derive block (steps 6 and 7) are then silently lost. Red on the assertion, not on a stub. |

## Types phase (after green)
- `withRowSchema((p) => hidden(p, { when: ({ value }) => expectTypeOf(value()).toEqualTypeOf<StatusMockRow>() }))` inside `createTable` checks that the row type reaches `when` without being written at the call site. If Open item 2 settles on an explicit generic, this check uses the explicit form instead.
- `// @ts-expect-error` on `p.status` inside the callback checks D5: the path has no child field paths.
- `// @ts-expect-error` on `hidden({ id: 'x' }, { when })` checks D19: a hand-made object is not a `RowPath`.
- `// @ts-expect-error` on passing a column handle (from a `columnSchema` path) to the row `hidden` checks that the column and row vocabularies stay apart. The two handles may otherwise match structurally, because both carry `id` + `PATH_RECORDER`.
- `expectTypeOf(withRowSchema(fn)).toEqualTypeOf<Feature<In, {}>>()`, or the decided member type: `withRowSchema` adds no store members.

## Not tested
- No `withRowSchema` → `hidden()` is false. Step 2 owns that default (the engine slot defaults to false).
- How the reducer combines a custom key with several writers, and the value of an unwritten key. Step 2's `createRowMetaKey`/reducer tests own both. E only checks that `withRowSchema` forwards to `metadata`.
- A path handle used after the schema function has finished throws `outside its schema function`. Over budget, damage low, likelihood low. The mechanism is shared and `runRecordedSchema` already covers it. Each existing schema has its own copy of this test (grouping, columns, metadata); bring this one back if the row path does not use `runRecordedSchema`.
- A derive block declaring the row-rule key throws `may only contribute members`. Over budget, damage low, likelihood low. `create-table.spec.ts` has one `it()` per key (`stages`, `parentLink`, `contextRows`); this would be a fourth copy of the same pattern.
- The schema function runs once at construction, not once per pass. Over budget, damage low, likelihood low.
- Field paths can be added later without a breaking change (D5). That is a design property, and nothing can fail on it today.
- `data-hidden`, keyboard navigation, `aria-rowcount`, select-all. Steps 4, 5 and 6 own these.

## Open
1. **Export name clash in `index.ts`.** Step 1 renames the column `visible()` to `hidden()`, and this step adds a row `hidden()`. Column `metadata` is already exported (`index.ts:78`), and step 2 adds a row `metadata`. Two options:
   - One function each, overloaded on the handle kind (Signal Forms has one `hidden`). Then `columns-schema/rules.ts` and `metadata.ts` join this step's files.
   - Separate names.

   This decides where the `hidden` stub goes and the last types-phase check.
2. **How `withRowSchema` gets the row type.** D19's example writes `withRowSchema<Order>((p) => …)`. The feature pattern in `libs/table/CLAUDE.md` says the row comes from `RowOf<In>` and is "never written at the call site". Decide which form applies. The `withRowSchema` stub signature and the first types check depend on it.
3. **Does `withRowSchema` take a derive block** (like `withSorting(config, derive)`)? If yes, seam H can run through `withRowSchema(fn, derive)` instead of a hand-built `createTableFeature`.
4. **Which step owns the new spec key and its place in `PIPELINE_BEHAVIOR_KEYS`.** Step 2's Do puts `hidden` in `PIPELINE_BEHAVIOR_KEYS`, but step 2's files do not list `api/create-table-feature.ts`, and step 3's files do. The key's name (for example `rowRules`) is also undecided. Seam H needs the name.
5. **Who wraps `when` for ADR-0014 (seam F): step 2's per-row evaluation or step 3's rule.** Also, "report once per callback per evaluation" has no clear meaning when each row has its own signal. Decide the dedupe unit (once per rule? once per row-signal recompute?). Seam F checks only the fallback and that a report happens, not how many.
