# Declarative schema rules for the table: hidden / disabled / metadata — internal coverage

**Date:** 2026-12-16 · **Depth:** standard

## Answer

No `hidden`, `disabled` or `metadata` property exists on `RenderRow`, and no design doc proposes one. Column-level `visible` and column `meta` are shipped; row-level equivalents were rejected or delegated to the consumer. The render row is a closed interface: no feature adds fields to it, and no consumer-facing extension point exists. [R1][R2][R3]

- **hidden (row):** absent as a flag. Hiding is structural: collapse pruning (ADR-0017) and filter predicates (ADR-0016). Column `visible` is implemented. [R4][R5][R6]
- **disabled (row):** absent. Per-cell disabled is a consumer Signal Forms concern ("no `ColumnDef` field … none is planned"). Per-row selectability is a write-path predicate, not a row field. Per-row expand eligibility was rejected. [R7][R8][R9][R10]
- **metadata (row):** absent. The only metadata mechanism is column-scoped (`createColumnMetaKey` / `metadata()` / `readColumnMeta`), implemented. [R11][R12]

## Method

- Version: not pinned. Read from the ng-table working tree (`libs/table/src`, `libs/table/docs`). No published package was read, and the branch was not checked.
- Read: source files (`src/`), ADR Decision/Alternatives sections, and decision logs. Context sections were not used as evidence.
- The acme copy (`libs/shared/table`, legacy) was grepped; its ADRs add no row-level rule.
- Reliability: `docs/1-state/work/**/archive/**` decisions can be superseded. Those cited are marked where that matters.

## Evidence

- `RenderRow<TRow>` has 13 fields and no index signature, `meta` bag, `hidden` or `disabled`. [R1]
- Row-level fields are added only by editing `api/types.ts`: `isExpanded`, `hasChildren`, `parentId`, `isContextRow`, `groupKey`, `aggregates`. ADR-0022 names this as the extension path. [R1][R13]
- `RenderNode` omits engine-stamped fields from `RenderRow`, so render stages cannot add arbitrary row properties. [R14]
- Column `visible` is a `metadata()` wrapper writing the internal `VISIBLE` key, AND-folded into `ColumnDef.visible`. [R15][R16]
- Consumer column metadata lands in `ColumnDef.meta`, a `ReadonlyMap`; it is never read by the engine. [R12][R17]
- Consumer metadata is single-writer; a duplicate `(column, key)` throws. [R18][R19]
- Feature-level column rules: `TableFeatureSpec.columnRules` is additive; a derive block cannot declare it. [R20][R21]
- Column metadata is "Implemented"; the broader reducer/Tier 2-3 design is spec only. [R22][R23]

## Comparison

| Question          | Row `hidden`                                | Row `disabled`                                                       | Row `metadata`                                    |
| ----------------- | ------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------- |
| Status            | absent (structural alternatives shipped)    | absent; per-cell delegated, per-row selectability shipped            | absent                                            |
| Shipped mechanism | collapse prune (engine) + filter predicates | `enableRowSelection` predicate + `isSelectable(id)` (selection only) | none on rows; column `meta` only                  |
| Recorded decision | ADR-0017 Decision [R5]                      | row-editing "No `ColumnDef` field … none is planned" [R7]            | ADR-0022 Alternative 3 rejects a cell object [R9] |

## Inventory

|     | Item                                                                                                                                                     | Tag                 | Source                                                                                                 |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------------------------------------------------ |
| R1  | `RenderRow<TRow>` fields: id, depth, kind, data, index, groupKey?, aggregates?, isExpanded?, hasChildren?, sourceIndex?, parentId?, isContextRow?, cells | interface           | libs/table/src/api/types.ts:28-73                                                                      |
| R2  | `RowKind = 'row' \| 'group'`                                                                                                                             | type                | libs/table/src/api/types.ts:26                                                                         |
| R3  | `ColumnDef` fields: id, accessor, visible, order, label, meta?                                                                                           | interface           | libs/table/src/api/types.ts:75-85                                                                      |
| R4  | ADR-0017: "A row is hidden iff `parentId` is set and absent from every contributed set" (Decision)                                                       | ADR                 | libs/table/docs/adr/0017-engine-owned-descendant-prune.md:34-38                                        |
| R5  | ADR-0017 "The engine stores no collapse state."                                                                                                          | ADR                 | libs/table/docs/adr/0017-engine-owned-descendant-prune.md:34                                           |
| R6  | ADR-0016 filter model is "one function (row → survives?)"                                                                                                | ADR                 | libs/table/docs/adr/0016-filtering-takes-a-predicate-list.md:10-12                                     |
| R7  | "Consumer schema, not column config and not store state … No `ColumnDef` field exists for this and none is planned."                                     | feature doc         | libs/table/docs/1-state/features/row-editing.md:100-103                                                |
| R8  | O10 resolved: "per-cell readonly/disabled is declared once via `applyEach` + `disabled()`/`applyWhen`. No `ColumnDef` field, no store involvement."      | decisions (work)    | libs/table/docs/1-state/work/row-editing/active/with-row-editing/2-decisions.md:209-210                |
| R9  | ADR-0022 Alt 3: forms-like cell object "Rejected — D4"                                                                                                   | ADR                 | libs/table/docs/adr/0022-render-row-cell-values.md:86-88                                               |
| R10 | ADR-0022 extension path: "a feature contributes its own optional `RenderRow` field, the way `isExpanded`/`hasChildren`/`aggregates` already do"          | ADR                 | libs/table/docs/adr/0022-render-row-cell-values.md:88-90                                               |
| R11 | `createColumnMetaKey`, `metadata`, `readColumnMeta`                                                                                                      | code                | libs/table/src/columns-schema/metadata.ts:16, 29, 81                                                   |
| R12 | Column meta is "never read by the engine": `meta?: ReadonlyMap<ColumnMetaKey<unknown>, unknown>`                                                         | code                | libs/table/src/api/types.ts:82-84                                                                      |
| R13 | Feature row fields set by stages: `isContextRow` stamped by engine                                                                                       | ADR                 | libs/table/docs/adr/0028-tree-parent-link-slot.md:17                                                   |
| R14 | `RenderNode extends Omit<RenderRow, 'depth'\|'index'\|…>`                                                                                                | code                | libs/table/src/engine/render-stages.ts:8-19                                                            |
| R15 | `visible(path, {when})` → `metadata(path, VISIBLE, when)`                                                                                                | code                | libs/table/src/columns-schema/rules.ts:15-19                                                           |
| R16 | `VISIBLE: ColumnMetaKey<boolean>`, AND-combined in fold                                                                                                  | code                | libs/table/src/engine/columns.ts:115, 136-143                                                          |
| R17 | `readColumnMeta(column, key)`                                                                                                                            | code                | libs/table/src/columns-schema/metadata.ts:81-86                                                        |
| R18 | Duplicate `metadata()` registration throws; "metadata has no reducer/combine"                                                                            | code                | libs/table/src/api/create-columns.ts:112-130                                                           |
| R19 | Single-writer scope cut and `VISIBLE` exemption                                                                                                          | doc                 | libs/table/docs/2-columns/reference/column-metadata.md:87-107                                          |
| R20 | `TableFeatureSpec.columnRules?: ColumnRuleRegistry<TRow>` "Additive only"                                                                                | code                | libs/table/src/engine/types.ts:122-126                                                                 |
| R21 | Derive block may not declare `columnRules`, `stages`, `renderStages`, etc.                                                                               | code                | libs/table/src/api/create-table-feature.ts:61-69, 81-90                                                |
| R22 | column-metadata.md status "implemented"                                                                                                                  | doc                 | libs/table/docs/2-columns/reference/column-metadata.md:6                                               |
| R23 | Generic reducer core "still **not implemented**"; Tier 2/3 "still spec only"                                                                             | doc                 | libs/table/docs/2-columns/reference/column-metadata.md:22; libs/table/docs/2-columns/architecture.md:6 |
| R24 | Selection predicate: "Write path, not read path … `isSelectable(id)` (D61)"                                                                              | ADR-like decision   | libs/table/docs/1-state/features/selection.md:78-101                                                   |
| R25 | Selection `enableRowSelection` predicate shipped                                                                                                         | code                | libs/table/src/api/features/with-selection/feature.ts:10, 38-42, 64, 78                                |
| R26 | Consumer-side disabled checkbox rejected (archived decision)                                                                                             | decision (archived) | libs/table/docs/1-state/work/selection/archive/with-selection/2-decisions.md:155-159                   |
| R27 | Checkbox renders disabled, not hidden (archived decision, not checked against shipped UI)                                                                | decision (archived) | libs/table/docs/1-state/work/selection/archive/with-selection/2-decisions.md:161-163                   |
| R28 | OQ-exp-4 "consumer-owned, no library gate … no per-row predicate, no `isExpandable(id)`"                                                                 | product doc         | libs/table/docs/0-product/expansion.md:475-478                                                         |
| R29 | Per-row UI flags like `forcedInvalid` are host signals                                                                                                   | doc                 | libs/table/docs/3-ui/stories.md:224-225                                                                |
| R30 | Columns hidden: `RenderRow.cells` unchanged                                                                                                              | decision (work)     | libs/table/docs/1-state/work/columns/active/render-columns/1-decisions.md:80                           |
| R31 | acme legacy: `hidden` in ADR-0017 is an internal accumulator, not a row field                                                                            | ADR (legacy)        | C:\Users\dmena\git\acme\libs\shared\table\docs\adr\0017-engine-owned-descendant-prune.md:24-32         |
| R32 | acme discovery: Signal Forms `hidden`/`disabled` are "structural, not cosmetic"                                                                          | discovery (acme)    | C:\Users\dmena\git\acme\docs\discovery\angular-signal-forms-schema-zod.md:67-69                        |
| R33 | Public exports: `createColumnMetaKey, metadata, readColumnMeta`                                                                                          | code                | libs/table/src/index.ts:78                                                                             |
| R34 | `stateOf(path)` resolver returns `Pick<ColumnDef, 'visible' \| 'label' \| 'meta'>`                                                                       | ADR/doc             | libs/table/docs/2-columns/reference/column-metadata.md:62-73                                           |
| R35 | Feature authoring: `createTableFeature(factory, derive?)`                                                                                                | code                | libs/table/src/api/create-table-feature.ts:13-34                                                       |

## Synthesis

- **Hidden:** the library already has three hide paths (column `visible`, collapse prune, filter predicates). None writes a flag onto the row. The ADR-0017 design (engine derives hidden from `parentId` plus contributed sets) is the closest thing to a row rule, and it is a derivation, not consumer metadata.
- **Disabled:** the library twice declined a row or cell flag and delegated to the consumer's forms schema (R7, R8, R28). The one exception is selection, which put the predicate on the write path (R24, R25). Those are two different answers. The selection exception rests on "two hand-maintained copies of one fact" (R26), which does not apply to a per-row form field.
- **Metadata:** the column side channel is built; the row side has nothing. ADR-0022 says any future row-level state goes in a new named field, not a bag.

## Against

- A per-row `disabled` flag is exactly what selection built (R25). The argument for it at row level is the same: one fact, one place. Nothing in the repo weighs this case for rows generally.
- R27 is an archived decision. The shipped checkbox was not verified.

## Not researched

- Git history or open issues in ng-table (not searched; scope was docs and source).
- `.claude/worktrees/**` copies (feature branches, not the main tree).
- `apps/site` demo code beyond grep hits.
- ng-table `docs/tickets/**`: none exist.

## Unverified

- Whether row-level `disabled` or `hidden` was discussed outside `libs/table/docs` (for example in issue threads): not checked, no network use.
- Whether the archived R27 checkbox behavior shipped: not checked against `src/directives`.
- Whether ADR-0017's engine-owned prune is fully implemented: the `focus.ts` comment implies so, but the prune stage was not read.
- Filtering removes rows from `rows()`: inferred from ADR-0016's "survives?" wording, not read in code.

## Sources

|     | Source                                                                                                                                                         | Version              | Verified                                          |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ------------------------------------------------- |
| R1  | C:\Users\dmena\git\ng-table\libs\table\src\api\types.ts:28-73                                                                                                  | working tree         | yes — read; 13 fields, no index signature         |
| R2  | C:\Users\dmena\git\ng-table\libs\table\src\api\types.ts:26                                                                                                     | working tree         | yes — read                                        |
| R3  | C:\Users\dmena\git\ng-table\libs\table\src\api\types.ts:75-85                                                                                                  | working tree         | yes — read                                        |
| R4  | C:\Users\dmena\git\ng-table\libs\table\docs\adr\0017-engine-owned-descendant-prune.md:34-38                                                                    | ADR                  | yes — Decision quoted                             |
| R5  | C:\Users\dmena\git\ng-table\libs\table\docs\adr\0017-engine-owned-descendant-prune.md:34                                                                       | ADR                  | yes — Decision quoted                             |
| R6  | C:\Users\dmena\git\ng-table\libs\table\docs\adr\0016-filtering-takes-a-predicate-list.md:10-12                                                                 | ADR                  | yes — read; "survives" wording only               |
| R7  | C:\Users\dmena\git\ng-table\libs\table\docs\1-state\features\row-editing.md:100-103                                                                            | feature doc          | yes — quoted                                      |
| R8  | C:\Users\dmena\git\ng-table\libs\table\docs\1-state\work\row-editing\active\with-row-editing\2-decisions.md:209-210                                            | decisions (work)     | yes — quoted                                      |
| R9  | C:\Users\dmena\git\ng-table\libs\table\docs\adr\0022-render-row-cell-values.md:86-88                                                                           | ADR                  | yes — Alternatives quoted                         |
| R10 | C:\Users\dmena\git\ng-table\libs\table\docs\adr\0022-render-row-cell-values.md:88-90                                                                           | ADR                  | yes — quoted                                      |
| R11 | C:\Users\dmena\git\ng-table\libs\table\src\columns-schema\metadata.ts:16, 29, 81                                                                               | working tree         | yes — read                                        |
| R12 | C:\Users\dmena\git\ng-table\libs\table\src\api\types.ts:82-84                                                                                                  | working tree         | yes — read                                        |
| R13 | C:\Users\dmena\git\ng-table\libs\table\docs\adr\0028-tree-parent-link-slot.md:17                                                                               | ADR                  | yes — read                                        |
| R14 | C:\Users\dmena\git\ng-table\libs\table\src\engine\render-stages.ts:8-19                                                                                        | working tree         | yes — read                                        |
| R15 | C:\Users\dmena\git\ng-table\libs\table\src\columns-schema\rules.ts:15-19                                                                                       | working tree         | yes — read                                        |
| R16 | C:\Users\dmena\git\ng-table\libs\table\src\engine\columns.ts:115, 136-143                                                                                      | working tree         | yes — read                                        |
| R17 | C:\Users\dmena\git\ng-table\libs\table\src\columns-schema\metadata.ts:81-86                                                                                    | working tree         | yes — read                                        |
| R18 | C:\Users\dmena\git\ng-table\libs\table\src\api\create-columns.ts:112-130                                                                                       | working tree         | yes — read                                        |
| R19 | C:\Users\dmena\git\ng-table\libs\table\docs\2-columns\reference\column-metadata.md:87-107                                                                      | doc                  | yes — read                                        |
| R20 | C:\Users\dmena\git\ng-table\libs\table\src\engine\types.ts:122-126                                                                                             | working tree         | yes — read                                        |
| R21 | C:\Users\dmena\git\ng-table\libs\table\src\api\create-table-feature.ts:61-69, 81-90                                                                            | working tree         | yes — read                                        |
| R22 | C:\Users\dmena\git\ng-table\libs\table\docs\2-columns\reference\column-metadata.md:6                                                                           | doc                  | yes — read                                        |
| R23 | C:\Users\dmena\git\ng-table\libs\table\docs\2-columns\reference\column-metadata.md:22; C:\Users\dmena\git\ng-table\libs\table\docs\2-columns\architecture.md:6 | doc                  | yes — read; "still not implemented" / "spec only" |
| R24 | C:\Users\dmena\git\ng-table\libs\table\docs\1-state\features\selection.md:78-101                                                                               | feature doc          | yes — read                                        |
| R25 | C:\Users\dmena\git\ng-table\libs\table\src\api\features\with-selection\feature.ts:10, 38-42, 64, 78                                                            | working tree         | yes — read                                        |
| R26 | C:\Users\dmena\git\ng-table\libs\table\docs\1-state\work\selection\archive\with-selection\2-decisions.md:155-159                                               | decisions (archived) | yes — read                                        |
| R27 | C:\Users\dmena\git\ng-table\libs\table\docs\1-state\work\selection\archive\with-selection\2-decisions.md:161-163                                               | decisions (archived) | yes — read; shipped UI not checked                |
| R28 | C:\Users\dmena\git\ng-table\libs\table\docs\0-product\expansion.md:475-478                                                                                     | product doc          | yes — read                                        |
| R29 | C:\Users\dmena\git\ng-table\libs\table\docs\3-ui\stories.md:224-225                                                                                            | doc                  | yes — read                                        |
| R30 | C:\Users\dmena\git\ng-table\libs\table\docs\1-state\work\columns\active\render-columns\1-decisions.md:80                                                       | decisions (work)     | yes — read                                        |
| R31 | C:\Users\dmena\git\acme\libs\shared\table\docs\adr\0017-engine-owned-descendant-prune.md:24-32                                                                 | ADR (legacy)         | yes — grep hit read                               |
| R32 | C:\Users\dmena\git\acme\docs\discovery\angular-signal-forms-schema-zod.md:67-69                                                                                | discovery (acme)     | yes — read                                        |
| R33 | C:\Users\dmena\git\ng-table\libs\table\src\index.ts:78                                                                                                         | working tree         | yes — grep hit                                    |
| R34 | C:\Users\dmena\git\ng-table\libs\table\docs\2-columns\reference\column-metadata.md:62-73                                                                       | doc                  | yes — read                                        |
| R35 | C:\Users\dmena\git\ng-table\libs\table\src\api\create-table-feature.ts:13-34                                                                                   | working tree         | yes — read                                        |
