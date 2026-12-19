# How do Angular Signal Forms implement declarative schema rules (`hidden`, `disabled`, `readonly`, metadata)?

**Date:** 2026-12-16 · **Depth:** standard

## Answer

Metadata is **not** the one primitive. Two parallel mechanisms share one engine: (a) fixed-slot rules `hidden`/`readonly` (boolean OR) and `disabled` (reason array), each with its own typed slot in a per-node `LogicContainer`; (b) a keyed, open-ended `metadata(path, key, logic)` store reduced per key by a `MetadataReducer`. Validators (`required`, `min`, ...) are _composites_: they write metadata (memo key + public key such as `REQUIRED`) **and** call `validate()`. [S3][S5][S6]
Every rule is a `LogicFn(ctx: FieldContext) => value`, registered on a `SchemaPath` at schema time, merged at field-tree build, evaluated as lazy `computed` on the field state. Conditionality = per-rule `when` option, or a subtree-wide `applyWhen` predicate that makes inner rules return `IGNORED`. [S2][S4][S7][S8]
Table-row analog: one `LogicFn<Row>`-per-slot (select/edit/class) plus one keyed metadata slot is the proven shape. TanStack and AG Grid ship only per-concern callbacks plus an untyped bag (`meta` / `context`). [S11][S12][S13][S14]

## Method

- Versions pinned: `@angular/forms@22.3.3` (registry `latest`; `v21-lts` = 21.2.27, **not read**) [S1]. Source read at git tag **`v22.3.3`** (the `v` is required; `22.3.3` 404s) [S7].
- d.ts and fesm read from unpkg (published artifact). `.ts` source read from GitHub tag, not `main`.
- WebFetch summarised the large files; quotes below are as returned, and several were paraphrased by the fetch model (flagged in Unverified).

## Evidence

### 1. Public API

- `hidden` — `hidden<TValue, TPathKind>(path, config?: { when?: NoInfer<LogicFn<TValue, boolean, TPathKind>> })`; no `when` ⇒ always hidden. [S3][S5]
- `readonly` — same shape as `hidden`. [S3][S5]
- `disabled` — `config?: { when?: string | NoInfer<LogicFn<TValue, boolean | string, TPathKind>> }`; a returned string becomes the `DisabledReason.message`; passing a bare function/string directly is `@deprecated`. [S3][S5]
- `DisabledReason` = `{ readonly fieldTree: ReadonlyFieldTree<unknown>; readonly message?: string }` — one reason per rule, **not** an array input; multiple rules produce the array. [S2][S5]
- Predicate receives `FieldContext`: `value` (Signal), `state`, `fieldTree`, `valueOf(path)`, `stateOf(path)`, `fieldTreeOf(path)`, `pathKeys`; `key` on Child paths; `index` on Item paths. [S2]
- Docs example: `disabled(schemaPath.couponCode, {when: ({valueOf}) => valueOf(schemaPath.total) < 50});` [S9]
- Conditional subtrees: `applyWhen(path, logic: LogicFn<TValue, boolean>, schema)`, `applyEach(path, schema)` (Item context for arrays, Child for objects), `apply(path, schema)`. [S2]
- `applyWhen` implementation: `pathNode.mergeIn(SchemaImpl.create(schema), { fn: logic, path })`; `applyEach` builds element path via `getChild(DYNAMIC)` and calls `apply`. [S4]
- Validators take the same `when`: `BaseValidatorConfig` has `when?: NoInfer<LogicFn<TValue, boolean, TPathKind>>`. [S3]

### 2. Runtime surface (all on `ReadonlyFieldState`, inherited by `FieldState`)

```ts
readonly hidden: Signal<boolean>;
readonly disabled: Signal<boolean>;
readonly disabledReasons: Signal<readonly DisabledReason[]>;
readonly readonly: Signal<boolean>;
metadata<M>(key: MetadataKey<M, any, any>): M | undefined;
hasMetadata(key: MetadataKey<any, any, any>): boolean;
```

[S2]

- All four state flags are `computed` (lazy; evaluated on first read). [S10]

```ts
readonly hidden = computed(() => (parent?.nodeState.hidden() || this.node.logicNode.logic.hidden.compute(this.node.context)) ?? false);
readonly disabledReasons = computed(() => [...(parent?.nodeState.disabledReasons() ?? []), ...logic.disabledReasons.compute(ctx)], {equal: shallowArrayEquals});
readonly disabled = computed(() => !!this.disabledReasons().length);
```

[S10]

- **Inheritance**: hidden/readonly/disabled flow _down_ from parent (OR / concat). Metadata does not (no parent read in `get`). [S10][S6]
- Combine on one path: hidden/readonly = `BooleanOrLogic` (`some(...)`, ignoring `IGNORED`); disabled = `ArrayMergeLogic<DisabledReason>`; metadata = `MetadataMergeLogic` reducing non-IGNORED results in registration order, empty ⇒ `reducer.getInitial()`. [S6][S4]
- `hidden`: hidden field "is ignored when determining valid, touched, dirty" state; `disabled` same for parent validation. [S2][S3]
- Metadata: `get(key)` lazily creates `computed(() => logic.compute(ctx))`; `has(key)` asks the logic container, not the map. [S6]
- `metadata(key)` returns `M` = the key's read type; for `createMetadataKey` that is `Signal<TAcc>` — so call it: `field().metadata(KEY)?.()`. [S2][S9]

### 3. Metadata as general primitive?

- `required()` = `metadata(path, MEMO_KEY, ctx => config.when ? config.when(ctx) : true)` + `metadata(path, REQUIRED, ({state}) => state.metadata(MEMO_KEY)())` + `validate(...)` reading the memo. [S5]
- `min`/`max`/`minLength`/`maxLength`/`pattern` repeat that pattern; `when` false ⇒ memo is `undefined` ⇒ constraint off. [S5]
- Built-in keys and reducers: `REQUIRED = createMetadataKey(MetadataReducer.or())`, `MIN_LENGTH = ...max()`, `MAX_LENGTH = ...min()`, `PATTERN = ...list()`; `MIN`/`MAX` are `LimitSelectionKey`s pointing at `MIN_NUMBER`/`MIN_DATE` etc. [S6]
- `MetadataReducer` members: `list`, `min`, `max`, `or`, `and`, `override`; interface = `{ reduce(acc, item), getInitial() }`. [S2][S6]
- `hidden`/`disabled`/`readonly` do **not** go through `metadata()`: they call `builder.addHiddenRule` / `addDisabledReasonRule` / `addReadonlyRule`, distinct from `addMetadataRule`. [S5][S6]
- Same engine, though: all are `LogicFn`s wrapped by `wrapWithPredicates` and merged by an `AbstractLogic` subclass. [S6][S4]

### 4. Custom key + template read

- `createMetadataKey<TWrite>()` — override semantics (last write wins). `createMetadataKey<TWrite, TAcc>(reducer)` — reduced. Define once at module scope; every call yields a unique key. [S2][S9b]
- Register: `metadata(path, KEY, ctx => value)`; returns the key. Reactive deps tracked via the logic fn. [S9b]
- Read: `hasMetadata(key)` guard, then `metadata(key)?.()`. [S9b]
- `createManagedMetadataKey(create, reducer?)`: `create(state, data: Signal<TAcc>)` runs once at field construction in the node's injection context; value stored as-is (e.g. `resource`, `effect`); `get` on a not-yet-created managed key throws. [S2][S7b][S6]

```ts
// shapes verified from S2 (d.ts); usage is the guide's, S9b
const HELP = createMetadataKey<string>();
form(model, (p) => {
  metadata(p.username, HELP, () => 'min 3 chars');
});
// template: f.username().metadata(HELP)?.()
```

### 5. Internal design

- Path layer: `SchemaPath` is a branded phantom `{[ɵɵTYPE]: {value; supportsRules; pathKind}}`; schema fn is called once with root `fieldPathProxy` (`SchemaImpl.compile()` cached). [S2][S6]
- Rules call `FieldPathNode.unwrapFieldPath(path).builder.add*Rule(logic)`. [S5]
- Builder: `LogicNodeBuilder` holds `all` sub-builders each with optional predicate; `mergeIn` closes the current builder to preserve order; `getChild(key)` creates child builders lazily. [S6][S7c]
- Realisation: `createLogic(builder, predicates, depth)` → `LeafLogicNode` / `CompositeLogicNode`; "LogicNodes are 1:1 with nodes in the Field tree"; predicates are bound to a field depth (`bindLevel`) so the predicate gets the right `FieldContext`. [S6][S7c]
- Storage: `LogicContainer { hidden: BooleanOrLogic; disabledReasons: ArrayMergeLogic<DisabledReason>; readonly: BooleanOrLogic; private metadata: Map<MetadataKey, MetadataMergeLogic> }`. [S7d]
- Runtime: `FieldNode` → `FieldNodeState` (flags above) + `FieldMetadataState` (map of lazy computeds; managed keys eager via `runMetadataCreateLifecycle`). [S10][S7e]
- Files (tag `v22.3.3`): `packages/forms/signals/src/schema/{logic.ts, logic_node.ts, path_node.ts, schema.ts}`, `src/field/{state.ts, metadata.ts}`, `src/api/rules/metadata.ts`. [S7][S7b][S7c][S7d][S7e][S10]

### 6. Table prior art

- TanStack v8.21.3: `enableRowSelection?: boolean | ((row: Row<TData>) => boolean)` (also `enableMultiRowSelection`, `enableSubRowSelection`); `row.getCanSelect()` = fn(row) else option `?? true`. Callback reads whole row, no `valueOf`-style cross-field context. [S11]
- TanStack `meta`: `ColumnMeta<TData, TValue>` / `TableMeta<TData>` are empty interfaces — consumer augments via declaration merging; untyped bag, no reducer. [S12]
- AG Grid 36.2.0: `editable?: boolean | EditableCallback<TData, TValue>`; `cellClassRules`; `getRowClass`/`getRowStyle` callbacks; `rowClassRules`; `context?: any` bag. [S13]
- AG Grid selectability: `isRowSelectable?: IsRowSelectable<TData>` on `CommonRowSelectionOptions` ("return `false` to make a row non-selectable"); top-level form deprecated since v32.2. [S14]
- None combine results from several rules; one callback per concern, one winner. No `hidden` equivalent at row level was found in the files read.

## Comparison

| Axis                       | Signal Forms 22.3.3                                      | TanStack Table 8.21.3                       | AG Grid 36.2.0                              |
| -------------------------- | -------------------------------------------------------- | ------------------------------------------- | ------------------------------------------- |
| Per-item enable rule       | `disabled(path,{when})` [S3]                             | `enableRowSelection(row)` [S11]             | `isRowSelectable`, `editable` cb [S13][S14] |
| Predicate input            | `FieldContext` (value, valueOf, stateOf, key/index) [S2] | `Row` only [S11]                            | cb params (not read)                        |
| Multiple rules on a target | OR / concat / reducer [S6]                               | single option, no merge [S11]               | single cb, no merge [S14]                   |
| Reason string              | `DisabledReason.message` [S2]                            | none                                        | none                                        |
| Open-ended typed extension | `MetadataKey` + reducer [S2]                             | `meta` interface merge, untyped merge [S12] | `context: any` [S13]                        |
| Subtree-conditional        | `applyWhen`/`applyEach` [S2]                             | n/a                                         | n/a                                         |

## Synthesis

- The brief's framing ("metadata is the primitive other rules are instances of") is half right: validators _are_ metadata composites, but `hidden`/`disabled`/`readonly` are separate fixed slots. Same merge engine, different storage; the split exists because those three need parent inheritance and fixed names, metadata needs open keys. [S5][S6][S10]
- Signal Forms makes the _combination policy_ the key's property (reducer), not the call site's. Tables never need this because they have one callback per concern; a schema that allows several contributors per row (per-column + per-table rules) does. [S6][S11]
- Laziness is per-signal `computed`; nothing eagerly evaluates unless managed. For per-row rules this means cost is paid only for rows read (virtualised rows). [S10][S6]
- Conditionality has two layers: per-rule `when` and subtree `applyWhen`. For rows, `applyWhen(row, pred, schema)` ≈ "row-class by predicate" without a flag per rule. [S4]

## Against

- Per-node `LogicContainer` + lazy `computed` per field per flag is heavy if one object exists per row × per rule; a table would likely share compiled logic per column/table and compute per row on demand. (Inference.)
- Parent inheritance (OR down the tree) has no direct row analog unless rows nest (grouping/tree).

## Not researched

- 21.x line (`21.2.27`): whether API differs; search result hints `metadata` signature differs in v21 docs [S15].
- `signals-compat`, async validation resource key (`IS_ASYNC_VALIDATION_RESOURCE`), `andMetadataKey` page (fetch returned the homepage, not an API page).
- Full `path_node.ts` / `schema.ts` / `FieldNode` constructor bodies; `ItemFieldContext` runtime construction.
- AG Grid callback parameter shapes (`IsRowSelectable`, `EditableCallback`), PrimeNG/MUI equivalents.

## Unverified

- Stability label ("stable since v22.0" for `createMetadataKey`): came only from a web-search summary [S15]; confirm at `angular.dev/api/forms/signals/createMetadataKey`.
- Several S5/S6 passages were returned by WebFetch as verbatim code but the fetcher also paraphrased parts (`MetadataReducer` bodies, `BooleanOrLogic.compute`); `addHiddenRule` etc. bodies were not seen. Confirm by reading `schema/logic.ts` and `logic_node.ts` directly.
- `AggregateMetadataKey` (named in the brief) is **absent** from 22.3.3 `_structure-chunk.d.ts`; the reducer lives on `MetadataKey` itself. Might exist in earlier 21.x; not checked.
- Template snippet in §4 is the guide's pattern, not a copied example; the exact guide code was summarised, not quoted.

## Sources

|     | Source                                                                                                     | Version      | Verified                                                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| S1  | https://registry.npmjs.org/@angular/forms                                                                  | dist-tags    | yes — latest 22.3.3, v21-lts 21.2.27                                                                                                    |
| S2  | https://unpkg.com/@angular/forms@22.3.3/types/_structure-chunk.d.ts                                        | 22.3.3       | yes — read; `AggregateMetadataKey` absent, `MetadataKey` holds `reducer`; `FieldState` inherits state members from `ReadonlyFieldState` |
| S3  | https://unpkg.com/@angular/forms@22.3.3/types/signals.d.ts                                                 | 22.3.3       | yes — read; `disabled` direct fn/string deprecated                                                                                      |
| S4  | https://unpkg.com/@angular/forms@22.3.3/fesm2022/_validation_errors-chunk.mjs                              | 22.3.3       | yes — read (applyWhen/applyEach/builder); fetcher paraphrased                                                                           |
| S5  | https://unpkg.com/@angular/forms@22.3.3/fesm2022/signals.mjs                                               | 22.3.3       | yes — read; showed `required` is metadata + validate composite, hidden/disabled bypass `metadata()`                                     |
| S6  | https://unpkg.com/@angular/forms@22.3.3/fesm2022/_validation_errors-chunk.mjs                              | 22.3.3       | yes — read (reducers, BooleanOrLogic, MetadataMergeLogic, state classes); paraphrased in parts                                          |
| S7  | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/api/rules/metadata.ts | v22.3.3      | yes — read; tag needs `v` prefix                                                                                                        |
| S7b | https://angular.dev/api/forms/signals/createManagedMetadataKey                                             | —            | no — cited via search result title only; behavior from S7                                                                               |
| S7c | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/schema/logic_node.ts  | v22.3.3      | yes — read                                                                                                                              |
| S7d | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/schema/logic.ts       | v22.3.3      | yes — read; `addHiddenRule` bodies not in it                                                                                            |
| S7e | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/field/metadata.ts     | v22.3.3      | yes — read                                                                                                                              |
| S9  | https://angular.dev/guide/forms/signals/field-state-management                                             | v22.3.3 site | yes — read                                                                                                                              |
| S9b | https://angular.dev/guide/forms/signals/field-metadata                                                     | v22.3.3 site | yes — read; summary only                                                                                                                |
| S10 | https://raw.githubusercontent.com/angular/angular/v22.3.3/packages/forms/signals/src/field/state.ts        | v22.3.3      | yes — read; flags are `computed`, parent-inherited                                                                                      |
| S11 | https://unpkg.com/@tanstack/table-core@8.21.3/src/features/RowSelection.ts                                 | 8.21.3       | yes — read                                                                                                                              |
| S12 | https://unpkg.com/@tanstack/table-core@8.21.3/src/types.ts                                                 | 8.21.3       | yes — read; `meta` interfaces empty                                                                                                     |
| S13 | https://unpkg.com/ag-grid-community@36.2.0/dist/types/src/entities/colDef.d.ts                             | 36.2.0       | yes — read                                                                                                                              |
| S14 | https://unpkg.com/ag-grid-community@36.2.0/dist/types/src/entities/gridOptions.d.ts                        | 36.2.0       | yes — read (offset 100000); `isRowSelectable` moved to `rowSelection` in v32.2                                                          |
| S15 | https://angular.dev/guide/forms/signals/field-metadata (search result list incl. v21/next variants)        | —            | no — search summary only                                                                                                                |
