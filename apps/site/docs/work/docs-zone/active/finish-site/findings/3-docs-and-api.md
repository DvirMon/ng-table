# Step 3: library docs and public API

Authority: `origin/main` at `427f775c`. Paths with no branch are `origin/main` (`git show origin/main:<path>`).

## Summary

- 182 exports: 180 from `@ngp/table`, 2 from `@ngp/table/forms`. Plus a CSS entry, `@ngp/table/row-animation.css` (`libs/table/package.json` `exports`).
- `libs/table/guide/` already holds a consumer guide: 15 pages, 12 type-checked examples and a generated `api.json`. It ships in the npm package (`libs/table/project.json`, build `assets`). **The site should generate from it, not from `libs/table/docs/`.**
- `api.json` (`libs/table/tools/generate-catalog.ts`, `npm run table:catalog`) already carries signature, summary, params, members, selectors and inputs. It can feed the API reference; 40 of 182 entries have an empty summary.
- JSDoc: 60 good, 82 partial, 40 none.

### Working tree differs from origin/main

- `libs/table/guide/`, `libs/table/tools/`, `libs/table/skills/` and `libs/table/package.json` are absent from this checkout.
- Export names of both barrels at `HEAD` equal `origin/main`.
- Uncommitted edits: `docs/0-product/expansion.md`, `docs/1-state/features/{row-editing,selection}.md`, `docs/2-columns/reference/column-metadata.md`, ADRs 0022 and 0027. Untracked: ADRs 0031, 0032, `docs/3-ui/work/sorting-stories/` (`git status`). They were not compared with `origin/main` line by line.
- `apps/site/content/nav.yml` has an extra `/features/row-editing` page and drops the number prefixes on section names.

## 1. Public API

### Directives: selectors, inputs, outputs

From `libs/table/guide/api.json`. No directive declares an output.

| Directive                      | Selector                                          | Inputs                                                           | exportAs        | Entry    |
| ------------------------------ | ------------------------------------------------- | ---------------------------------------------------------------- | --------------- | -------- |
| `NgpTableDirective`            | `table[ngpTable], div[ngpTable]`                  | `ngpTable: TableStore`                                           |                 | root     |
| `NgpTableRowDirective`         | `tr[ngpTableRow], div[ngpTableRow]`               | `ngpTableRow: RenderRow`                                         |                 | root     |
| `NgpTableHeaderCellDirective`  | `th[ngpTableHeaderCell], div[ngpTableHeaderCell]` | `ngpTableHeaderCell: number`                                     |                 | root     |
| `NgpTableCellDirective`        | `td[ngpTableCell], div[ngpTableCell]`             | `ngpTableCell: number`                                           |                 | root     |
| `NgpTableTreeRowDirective`     | `tr/div[ngpTableRow][ngpTableTreeRow]`            | none                                                             |                 | root     |
| `NgpTableTreeToggleDirective`  | `button[ngpTableTreeToggle]`                      | none                                                             |                 | root     |
| `NgpTablePanelDirective`       | `[ngpTablePanel]`                                 | `ngpTablePanel: RowId`                                           | `ngpTablePanel` | root     |
| `NgpTablePanelToggleDirective` | `button[ngpTablePanelToggle]`                     | none                                                             |                 | root     |
| `NgpTableRowMoveDirective`     | `table/div[ngpTableRowMove]`                      | `flipTiming: KeyframeAnimationOptions`                           |                 | root     |
| `NgpTableRowFieldDirective`    | `[ngpTableRowField]` (structural)                 | `ngpTableRowField: RenderRow`, `ngpTableRowFieldFrom: FieldTree` |                 | `/forms` |

`NgpTableCollapsibleTrigger`, the base class of both toggles, is not exported (`directives/ngp-table-collapsible-trigger.directive.ts:17`).

### JSDoc rating rule

- good: has a doc comment; functions, directives and consts also have an `@example`; all interface members documented.
- partial: comment present, but example or member docs missing.
- none: no comment on the declaration.

Mechanical check (TypeScript AST). Accuracy of the text was not reviewed.

Fix first for an API page (no or few member docs on types users read): `TableStore` (6/10 members), `RenderRow`, `ColumnDef` (1/6), `SelectionMembers` (1/8), `FilteringMembers`, `GroupingMembers` type doc, `SortingMembers` type doc, every `With*Config` type.

### Every export, by proposed target page

Each target page gets an "API" section. The same rows also feed `/api/*`.

#### /core/columns (30)

| Export                   | Kind      | Area     | Source (`libs/table/src/`)       | JSDoc                 |
| ------------------------ | --------- | -------- | -------------------------------- | --------------------- |
| `createColumns`          | function  | core     | `api/create-columns.ts:37`       | good                  |
| `ColumnDef`              | interface | core     | `api/types.ts:75`                | none (members 1/6)    |
| `ColumnDefInput`         | type      | core     | `api/types.ts:90`                | good                  |
| `ColumnWrite`            | type      | core     | `api/types.ts:97`                | good                  |
| `ColumnDecl`             | interface | core     | `api/types.ts:110`               | partial (members 0/5) |
| `Presentation`           | interface | core     | `api/types.ts:119`               | partial (members 0/2) |
| `ColumnBuilder`          | interface | core     | `api/types.ts:125`               | good                  |
| `ColumnSet`              | interface | core     | `api/types.ts:143`               | partial (members 0/2) |
| `ColumnValueMap`         | type      | core     | `api/types.ts:149`               | good                  |
| `ColumnIdIn`             | type      | core     | `api/types.ts:153`               | good                  |
| `ColumnValues`           | type      | core     | `api/types.ts:160`               | good                  |
| `ColumnsUpdater`         | type      | core     | `api/types.ts:226`               | none                  |
| `columnSchema`           | function  | column   | `columns-schema/schema.ts:59`    | good                  |
| `visible`                | function  | column   | `columns-schema/rules.ts:15`     | partial (no example)  |
| `visibleAsync`           | function  | column   | `columns-schema/rules.ts:38`     | partial (no example)  |
| `createColumnMetaKey`    | function  | column   | `columns-schema/metadata.ts:16`  | partial (no example)  |
| `metadata`               | function  | column   | `columns-schema/metadata.ts:29`  | partial (no example)  |
| `readColumnMeta`         | function  | column   | `columns-schema/metadata.ts:81`  | partial (no example)  |
| `setColumns`             | function  | mutation | `mutations/update-columns.ts:13` | partial (no example)  |
| `reorderColumns`         | function  | mutation | `mutations/update-columns.ts:23` | partial (no example)  |
| `toggleColumnVisibility` | function  | mutation | `mutations/update-columns.ts:30` | partial (no example)  |
| `ColumnHandle`           | interface | column   | `columns-schema/types.ts:29`     | none (members 1/2)    |
| `ColumnMetaKey`          | interface | column   | `columns-schema/types.ts:50`     | partial (members 1/2) |
| `ColumnRule`             | type      | column   | `columns-schema/types.ts:90`     | none                  |
| `ColumnRuleContext`      | interface | column   | `columns-schema/types.ts:10`     | partial (members 1/2) |
| `ColumnSchema`           | interface | column   | `columns-schema/types.ts:40`     | partial (members 0/2) |
| `ColumnsPath`            | type      | column   | `columns-schema/types.ts:25`     | good                  |
| `ColumnsSchemaFn`        | type      | column   | `columns-schema/types.ts:35`     | none                  |
| `ColumnRuleEntry`        | interface | engine   | `engine/columns.ts:122`          | partial (members 0/3) |
| `ColumnRuleRegistry`     | type      | engine   | `engine/columns.ts:132`          | good                  |

#### /core/rows-and-rendering (9)

| Export                        | Kind      | Area      | Source (`libs/table/src/`)                         | JSDoc                |
| ----------------------------- | --------- | --------- | -------------------------------------------------- | -------------------- |
| `RowKind`                     | type      | core      | `api/types.ts:26`                                  | good                 |
| `RenderRow`                   | interface | core      | `api/types.ts:28`                                  | none (members 11/13) |
| `NGP_TABLE_STORE`             | token     | directive | `directives/table.tokens.ts:12`                    | good                 |
| `NGP_TABLE_ROW`               | token     | directive | `directives/table.tokens.ts:16`                    | good                 |
| `NGP_TABLE_ROW_MOVE`          | token     | directive | `directives/table.tokens.ts:20`                    | good                 |
| `NgpTableDirective`           | directive | directive | `directives/ngp-table.directive.ts:61`             | good                 |
| `NgpTableRowDirective`        | directive | directive | `directives/ngp-table-row.directive.ts:29`         | good                 |
| `NgpTableHeaderCellDirective` | directive | directive | `directives/ngp-table-header-cell.directive.ts:34` | good                 |
| `NgpTableCellDirective`       | directive | directive | `directives/ngp-table-cell.directive.ts:33`        | good                 |

#### /core/table (7)

| Export           | Kind      | Area | Source (`libs/table/src/`) | JSDoc                  |
| ---------------- | --------- | ---- | -------------------------- | ---------------------- |
| `createTable`    | function  | core | `api/create-table.ts:23`   | good                   |
| `RowId`          | type      | core | `api/types.ts:7`           | none                   |
| `TableDataInput` | type      | core | `api/types.ts:11`          | good                   |
| `TrackByFn`      | type      | core | `api/types.ts:20`          | none                   |
| `TrackByConfig`  | type      | core | `api/types.ts:22`          | none                   |
| `TableConfig`    | interface | core | `api/types.ts:208`         | partial (members 0/3)  |
| `TableStore`     | interface | core | `api/types.ts:260`         | partial (members 6/10) |

#### /core/writing-rows (4)

| Export       | Kind     | Area     | Source (`libs/table/src/`)      | JSDoc |
| ------------ | -------- | -------- | ------------------------------- | ----- |
| `RowUpdater` | type     | core     | `api/types.ts:233`              | good  |
| `insertRow`  | function | mutation | `mutations/row-mutations.ts:25` | good  |
| `removeRow`  | function | mutation | `mutations/row-mutations.ts:49` | good  |
| `patchRow`   | function | mutation | `mutations/row-mutations.ts:74` | good  |

#### /extending/custom-features (21)

| Export                  | Kind      | Area   | Source (`libs/table/src/`)             | JSDoc                  |
| ----------------------- | --------- | ------ | -------------------------------------- | ---------------------- |
| `DerivedDict`           | type      | core   | `api/types.ts:193`                     | none                   |
| `ReadonlyStore`         | type      | core   | `api/types.ts:199`                     | good                   |
| `AnyTableFeature`       | type      | core   | `api/types.ts:224`                     | none                   |
| `createTableFeature`    | function  | core   | `api/create-table-feature.ts:39`       | good                   |
| `composeFeatures`       | function  | core   | `api/features/compose-features.ts:177` | good                   |
| `TableFeatureSpec`      | interface | engine | `engine/types.ts:86`                   | partial (members 9/10) |
| `Feature`               | interface | engine | `engine/types.ts:165`                  | good                   |
| `Shape`                 | type      | engine | `engine/types.ts:141`                  | none (members 0/1)     |
| `RowOf`                 | type      | engine | `engine/types.ts:142`                  | none                   |
| `ParentLink`            | type      | engine | `engine/types.ts:29`                   | good                   |
| `StageContext`          | type      | engine | `engine/types.ts:42`                   | partial (members 0/2)  |
| `createWritableView`    | function  | engine | `engine/writable-view.ts:18`           | partial (no example)   |
| `WritableView`          | interface | engine | `engine/writable-view.ts:9`            | partial (members 0/1)  |
| `pruneByIds`            | function  | engine | `engine/rows.ts:87`                    | partial (no example)   |
| `resolveIndex`          | function  | engine | `engine/rows.ts:37`                    | partial (no example)   |
| `mapNodes`              | function  | engine | `engine/render-stages.ts:53`           | partial (no example)   |
| `RenderNode`            | interface | engine | `engine/render-stages.ts:8`            | partial (members 1/2)  |
| `RenderStageRegistry`   | interface | engine | `engine/render-stages.ts:33`           | partial (members 0/2)  |
| `PipelineStageRegistry` | interface | engine | `engine/pipeline.ts:11`                | partial (members 0/3)  |
| `stageSchema`           | function  | engine | `schema/stage-schema.ts:43`            | good                   |
| `stage`                 | function  | engine | `schema/stage-rules.ts:50`             | good                   |

#### /features/computed-values (1)

| Export         | Kind     | Area | Source (`libs/table/src/`)         | JSDoc |
| -------------- | -------- | ---- | ---------------------------------- | ----- |
| `withComputed` | function | core | `api/features/with-computed.ts:72` | good  |

#### /features/detail-panel (7)

| Export                         | Kind      | Area      | Source (`libs/table/src/`)                          | JSDoc                 |
| ------------------------------ | --------- | --------- | --------------------------------------------------- | --------------------- |
| `NgpTablePanelDirective`       | directive | directive | `directives/ngp-table-panel.directive.ts:40`        | good                  |
| `NgpTablePanelToggleDirective` | directive | directive | `directives/ngp-table-panel-toggle.directive.ts:28` | good                  |
| `withExpansion`                | function  | feature   | `api/features/with-expansion.ts:223`                | good                  |
| `WithExpansionConfig`          | interface | feature   | `api/features/with-expansion.ts:14`                 | none                  |
| `ExpansionMembers`             | interface | feature   | `api/features/with-expansion.ts:64`                 | none (members 0/1)    |
| `ExpansionChange`              | interface | feature   | `api/features/expansion/state.ts:24`                | partial (members 0/2) |
| `ExpansionWriteOptions`        | interface | feature   | `api/features/expansion/state.ts:9`                 | none                  |

#### /features/filtering (21)

| Export                | Kind      | Area    | Source (`libs/table/src/`)                   | JSDoc                 |
| --------------------- | --------- | ------- | -------------------------------------------- | --------------------- |
| `withFiltering`       | function  | feature | `api/features/with-filtering/feature.ts:58`  | good                  |
| `WithFilteringConfig` | interface | feature | `api/features/with-filtering/feature.ts:23`  | none                  |
| `FilteringMembers`    | interface | feature | `api/features/with-filtering/feature.ts:39`  | none (members 0/1)    |
| `Filters`             | type      | feature | `api/features/with-filtering/types.ts:88`    | good                  |
| `FilterNode`          | interface | feature | `api/features/with-filtering/types.ts:37`    | partial (members 4/5) |
| `FilterOptions`       | interface | feature | `api/features/with-filtering/types.ts:16`    | partial (members 3/4) |
| `FiltersPath`         | type      | feature | `api/features/with-filtering/types.ts:103`   | good                  |
| `anyOf`               | function  | rule    | `api/features/with-filtering/rules.ts:264`   | partial (no example)  |
| `contains`            | function  | rule    | `api/features/with-filtering/rules.ts:99`    | partial (no example)  |
| `equals`              | function  | rule    | `api/features/with-filtering/rules.ts:74`    | partial (no example)  |
| `filter`              | function  | rule    | `api/features/with-filtering/rules.ts:233`   | partial (no example)  |
| `hasAny`              | function  | rule    | `api/features/with-filtering/rules.ts:177`   | partial (no example)  |
| `hasNone`             | function  | rule    | `api/features/with-filtering/rules.ts:203`   | partial (no example)  |
| `inDateRange`         | function  | rule    | `api/features/with-filtering/rules.ts:151`   | partial (no example)  |
| `inRange`             | function  | rule    | `api/features/with-filtering/rules.ts:125`   | partial (no example)  |
| `hasAnyOf`            | function  | rule    | `api/features/with-filtering/matchers.ts:56` | partial (no example)  |
| `hasNoneOf`           | function  | rule    | `api/features/with-filtering/matchers.ts:63` | partial (no example)  |
| `isContaining`        | function  | rule    | `api/features/with-filtering/matchers.ts:23` | partial (no example)  |
| `isEqual`             | function  | rule    | `api/features/with-filtering/matchers.ts:16` | partial (no example)  |
| `isInDateRange`       | function  | rule    | `api/features/with-filtering/matchers.ts:43` | partial (no example)  |
| `isInRange`           | function  | rule    | `api/features/with-filtering/matchers.ts:30` | partial (no example)  |

#### /features/grouping (25)

| Export               | Kind      | Area     | Source (`libs/table/src/`)                  | JSDoc                 |
| -------------------- | --------- | -------- | ------------------------------------------- | --------------------- |
| `GroupingUpdater`    | type      | core     | `api/types.ts:170`                          | none                  |
| `GroupKey`           | type      | core     | `api/types.ts:173`                          | good                  |
| `ClusterSummary`     | interface | core     | `api/types.ts:176`                          | partial (members 0/3) |
| `GroupSummary`       | interface | core     | `api/types.ts:183`                          | partial (members 0/1) |
| `GroupWhen`          | type      | core     | `api/types.ts:187`                          | none                  |
| `GroupOrder`         | type      | core     | `api/types.ts:191`                          | good                  |
| `withGrouping`       | function  | feature  | `api/features/with-grouping/feature.ts:274` | good                  |
| `WithGroupingConfig` | interface | feature  | `api/features/with-grouping/feature.ts:62`  | none                  |
| `GroupingMembers`    | interface | feature  | `api/features/with-grouping/feature.ts:77`  | none                  |
| `aggregate`          | function  | rule     | `api/features/with-grouping/schema.ts:146`  | partial (no example)  |
| `grouping`           | function  | rule     | `api/features/with-grouping/schema.ts:52`   | partial (no example)  |
| `groupingAsync`      | function  | rule     | `api/features/with-grouping/schema.ts:105`  | partial (no example)  |
| `groupKey`           | function  | rule     | `api/features/with-grouping/schema.ts:74`   | partial (no example)  |
| `groupOrder`         | function  | rule     | `api/features/with-grouping/schema.ts:129`  | partial (no example)  |
| `GroupingAsyncOpts`  | interface | rule     | `api/features/with-grouping/schema.ts:90`   | partial (members 0/5) |
| `AnyGroupingRule`    | type      | feature  | `api/features/with-grouping/types.ts:67`    | none                  |
| `GroupAggregateRule` | interface | feature  | `api/features/with-grouping/types.ts:61`    | partial (members 0/3) |
| `GroupingAsyncRule`  | interface | feature  | `api/features/with-grouping/types.ts:24`    | partial (members 1/7) |
| `GroupingLevel`      | interface | feature  | `api/features/with-grouping/types.ts:76`    | partial (members 0/2) |
| `GroupingRule`       | interface | feature  | `api/features/with-grouping/types.ts:9`     | partial (members 2/4) |
| `GroupingSchemaFn`   | type      | feature  | `api/features/with-grouping/types.ts:105`   | good                  |
| `setGroupLevels`     | function  | mutation | `mutations/update-grouping.ts:4`            | partial (no example)  |
| `addGroupLevel`      | function  | mutation | `mutations/update-grouping.ts:10`           | partial (no example)  |
| `removeGroupLevel`   | function  | mutation | `mutations/update-grouping.ts:22`           | partial (no example)  |
| `reorderGroupLevels` | function  | mutation | `mutations/update-grouping.ts:29`           | partial (no example)  |

#### /features/optimistic-updates (9)

| Export              | Kind      | Area     | Source (`libs/table/src/`)              | JSDoc                |
| ------------------- | --------- | -------- | --------------------------------------- | -------------------- |
| `withOptimistic`    | function  | feature  | `api/features/with-optimistic.ts:65`    | good                 |
| `OptimisticMembers` | interface | feature  | `api/features/with-optimistic.ts:13`    | none                 |
| `captureEdit`       | function  | mutation | `mutations/optimistic-mutations.ts:34`  | partial (no example) |
| `discardEdit`       | function  | mutation | `mutations/optimistic-mutations.ts:117` | partial (no example) |
| `patchEdit`         | function  | mutation | `mutations/optimistic-mutations.ts:167` | partial (no example) |
| `releaseEdit`       | function  | mutation | `mutations/optimistic-mutations.ts:60`  | partial (no example) |
| `removeEdit`        | function  | mutation | `mutations/optimistic-mutations.ts:140` | partial (no example) |
| `revertEdit`        | function  | mutation | `mutations/optimistic-mutations.ts:88`  | partial (no example) |
| `swapRowId`         | function  | mutation | `mutations/optimistic-mutations.ts:197` | partial (no example) |

#### /features/row-animation (1)

| Export                     | Kind      | Area      | Source (`libs/table/src/`)                      | JSDoc |
| -------------------------- | --------- | --------- | ----------------------------------------------- | ----- |
| `NgpTableRowMoveDirective` | directive | directive | `directives/ngp-table-row-move.directive.ts:66` | good  |

#### /features/row-editing (18)

| Export                                 | Kind      | Area      | Source (`libs/table/src/`)                       | JSDoc                 |
| -------------------------------------- | --------- | --------- | ------------------------------------------------ | --------------------- |
| `withRowEdit`                          | function  | feature   | `api/features/with-row-edit.ts:133`              | good                  |
| `WithRowEditConfig`                    | interface | feature   | `api/features/with-row-edit.ts:14`               | none                  |
| `RowEditMembers`                       | type      | feature   | `api/features/with-row-edit.ts:30`               | good                  |
| `EditingState`                         | interface | feature   | `api/features/editing/state.ts:56`               | partial (members 2/3) |
| `EditingUpdater`                       | type      | feature   | `api/features/editing/state.ts:77`               | none                  |
| `EditingUpdaterContext`                | interface | feature   | `api/features/editing/state.ts:66`               | none (members 2/4)    |
| `PendingOp`                            | type      | feature   | `api/features/editing/state.ts:19`               | good                  |
| `RowRestorePoint`                      | interface | feature   | `api/features/editing/state.ts:25`               | partial (members 1/3) |
| `RowSnapshot`                          | type      | feature   | `api/features/editing/state.ts:33`               | none                  |
| `SnapshotMap`                          | type      | feature   | `api/features/editing/state.ts:45`               | good                  |
| `beginEdit`                            | function  | mutation  | `mutations/row-edit-mutations.ts:50`             | partial (no example)  |
| `clearEdit`                            | function  | mutation  | `mutations/row-edit-mutations.ts:191`            | partial (no example)  |
| `createRow`                            | function  | mutation  | `mutations/row-edit-mutations.ts:107`            | partial (no example)  |
| `endEdit`                              | function  | mutation  | `mutations/row-edit-mutations.ts:172`            | partial (no example)  |
| `BeginEditOptions`                     | interface | mutation  | `mutations/row-edit-mutations.ts:27`             | good                  |
| `PatchEditOptions`                     | interface | feature   | `api/features/editing/state.ts:36`               | good                  |
| `NgpTableRowFieldDirective` (`/forms`) | directive | directive | `directives/ngp-table-row-field.directive.ts:31` | partial (no example)  |
| `NgpTableRowFieldContext` (`/forms`)   | interface | directive | `directives/ngp-table-row-field.directive.ts:19` | none (members 0/2)    |

#### /features/selection (6)

| Export                  | Kind      | Area    | Source (`libs/table/src/`)                   | JSDoc                 |
| ----------------------- | --------- | ------- | -------------------------------------------- | --------------------- |
| `withSelection`         | function  | feature | `api/features/with-selection/feature.ts:216` | good                  |
| `WithSelectionConfig`   | interface | feature | `api/features/with-selection/feature.ts:8`   | none (members 2/3)    |
| `SelectionChange`       | interface | feature | `api/features/with-selection/feature.ts:16`  | none (members 0/2)    |
| `SelectionWriteOptions` | interface | feature | `api/features/with-selection/feature.ts:26`  | partial (members 0/1) |
| `SelectionMembers`      | interface | feature | `api/features/with-selection/feature.ts:30`  | none (members 1/8)    |
| `selectAllIds`          | function  | feature | `api/features/with-selection/utils.ts:10`    | partial (no example)  |

#### /features/sorting (14)

| Export              | Kind      | Area    | Source (`libs/table/src/`)                 | JSDoc                 |
| ------------------- | --------- | ------- | ------------------------------------------ | --------------------- |
| `SortDirection`     | type      | core    | `api/types.ts:13`                          | none                  |
| `SortRule`          | interface | core    | `api/types.ts:15`                          | none (members 0/2)    |
| `withSorting`       | function  | feature | `api/features/with-sorting/feature.ts:339` | good                  |
| `WithSortingConfig` | interface | feature | `api/features/with-sorting/feature.ts:27`  | none                  |
| `SortingMembers`    | interface | feature | `api/features/with-sorting/feature.ts:50`  | none                  |
| `sortNulls`         | function  | rule    | `api/features/with-sorting/schema.ts:55`   | partial (no example)  |
| `sortFn`            | function  | rule    | `api/features/with-sorting/schema.ts:72`   | partial (no example)  |
| `sortable`          | function  | rule    | `api/features/with-sorting/schema.ts:92`   | partial (no example)  |
| `sortingSchema`     | function  | rule    | `api/features/with-sorting/schema.ts:118`  | good                  |
| `SortingHandle`     | interface | feature | `api/features/with-sorting/types.ts:47`    | partial (members 2/3) |
| `SortingPath`       | type      | feature | `api/features/with-sorting/types.ts:58`    | good                  |
| `SortingSchemaFn`   | type      | feature | `api/features/with-sorting/types.ts:63`    | good                  |
| `SortNullsOpts`     | interface | feature | `api/features/with-sorting/types.ts:31`    | none                  |
| `SortableOpts`      | interface | feature | `api/features/with-sorting/types.ts:38`    | none                  |

#### /features/tree (6)

| Export                        | Kind      | Area      | Source (`libs/table/src/`)                         | JSDoc                 |
| ----------------------------- | --------- | --------- | -------------------------------------------------- | --------------------- |
| `NgpTableTreeRowDirective`    | directive | directive | `directives/ngp-table-tree-row.directive.ts:20`    | good                  |
| `NgpTableTreeToggleDirective` | directive | directive | `directives/ngp-table-tree-toggle.directive.ts:29` | good                  |
| `withTree`                    | function  | feature   | `api/features/with-tree/feature.ts:299`            | good                  |
| `WithTreeConfig`              | interface | feature   | `api/features/with-tree/types.ts:12`               | none                  |
| `TreeMembers`                 | interface | feature   | `api/features/with-tree/types.ts:60`               | partial (members 0/1) |
| `TreeWriteOptions`            | type      | feature   | `api/features/with-tree/types.ts:10`               | good                  |

#### /guides/accessibility (3)

| Export             | Kind      | Area | Source (`libs/table/src/`) | JSDoc                 |
| ------------------ | --------- | ---- | -------------------------- | --------------------- |
| `FocusTarget`      | type      | core | `api/types.ts:239`         | good                  |
| `FocusMoveOptions` | interface | core | `api/types.ts:244`         | none                  |
| `TableFocus`       | interface | core | `api/types.ts:250`         | partial (members 1/2) |

### Unmerged branches (export changes)

`feat/297-row-schema`:

- Add: `selectable`, `withRowSchema`, `expandable`, `createRowMetaKey`, `and`, `list`, `max`, `min`, `or`, `RowMetaKey`, `RowMetaKeyOptions`, `RowMetaReducer`, `RowRuleContext`, `RowPath`, `RowSchemaFn`.
- Rename: `visible` to `hidden`, `visibleAsync` to `hiddenAsync`, `toggleColumnVisibility` to `toggleColumnHidden`. The column field is `hidden` (`api/types.ts:89` on that branch).
- Remove: none beyond the renames.
- DOM: rows gain `data-hidden` and opt-in `data-<attr>`; panel toggle gains a disabled state with `data-expandable="false"`.
- The branch has no `libs/table/guide/`, so its changes are not in the guide yet.

`feat/ng-signal-table-rename`:

- Package `@ngp/table` to `ng-signal-table`; MCP package `ng-signal-table-mcp`.
- 14 renames: `NGP_TABLE_{STORE,ROW,ROW_MOVE}` to `NG_TABLE_*`; all 10 `NgpTable*` directive classes and `NgpTableRowFieldContext` to `NgTable*`.
- Selectors `ngpTable*` to `ngTable*`; CSS `--ngp-table-row-depth` to `--ng-table-row-depth`; classes `ng-table-row--enter|leave`.
- Adds or removes nothing else. Site pages, demos and `nav` text that name `ngp` must follow.

## 2. Docs inventory

Verdicts: **publish** (use nearly as is), **rewrite** (source for a consumer page), **internal**.

### Package docs (`libs/table/`)

| File                               | Topic                                          | Audience           | Verdict                   | Target                                             |
| ---------------------------------- | ---------------------------------------------- | ------------------ | ------------------------- | -------------------------------------------------- |
| `guide/index.md`                   | Guide map, what is not provided                | consumer           | rewrite                   | `/overview`                                        |
| `guide/getting-started.md`         | Install, first table, core members, directives | consumer           | rewrite (split)           | `/getting-started/*`, `/core/table`                |
| `guide/agent-setup.md`             | Agent block, skill, MCP                        | consumer           | publish                   | `/resources/ai-agents`                             |
| `guide/column-schema.md`           | Columns, rules, metadata                       | consumer           | publish                   | `/core/columns`                                    |
| `guide/sorting.md`                 | Sorting                                        | consumer           | publish                   | `/features/sorting`                                |
| `guide/filtering.md`               | Filtering                                      | consumer           | publish                   | `/features/filtering`                              |
| `guide/selection.md`               | Selection                                      | consumer           | publish                   | `/features/selection`                              |
| `guide/detail-panel.md`            | Detail panel                                   | consumer           | publish                   | `/features/detail-panel`                           |
| `guide/tree.md`                    | Tree rows                                      | consumer           | publish                   | `/features/tree`                                   |
| `guide/grouping.md`                | Grouping                                       | consumer           | publish                   | `/features/grouping`                               |
| `guide/row-edit.md`                | Row editing, forms                             | consumer           | publish                   | `/features/row-editing`                            |
| `guide/optimistic.md`              | Optimistic updates                             | consumer           | publish                   | `/features/optimistic-updates`                     |
| `guide/computed-state.md`          | Derived values                                 | consumer           | publish                   | `/features/computed-values`                        |
| `guide/custom-feature.md`          | Feature authoring, paging example              | consumer           | publish                   | `/extending/custom-features`                       |
| `guide/mistakes.md`                | Errors, compatibility, TanStack map            | consumer           | publish (split)           | `/guides/common-mistakes`, `/guides/from-tanstack` |
| `guide/examples/*.example.ts` (12) | Complete components                            | consumer           | publish                   | code on the matching page                          |
| `guide/api.json`                   | Generated API catalog                          | consumer (machine) | publish as input          | `/api/*`                                           |
| `skills/build-ngp-table/SKILL.md`  | Agent skill                                    | consumer agent     | publish as link           | `/resources/ai-agents`                             |
| `README.md`                        | npm page: why, install, quick start, fit       | consumer           | rewrite                   | `/overview`, `/getting-started/quick-start`        |
| `CHANGELOG.md`                     | Changes (one Unreleased entry)                 | consumer           | publish                   | `/resources/changelog`                             |
| `CONTEXT.md`                       | Glossary, selector prefix                      | maintainer         | rewrite (glossary subset) | `/resources/glossary`                              |
| `CLAUDE.md`                        | Invariants                                     | maintainer         | internal                  |                                                    |
| `evals/**`                         | Agent evals                                    | maintainer         | internal                  |                                                    |

### Other

| File                                                           | Topic                             | Audience   | Verdict                      | Target                 |
| -------------------------------------------------------------- | --------------------------------- | ---------- | ---------------------------- | ---------------------- |
| `libs/table-mcp/README.md`                                     | MCP server setup                  | consumer   | publish                      | `/resources/ai-agents` |
| `llms.txt` (root)                                              | Index of repo contexts, generated | maintainer | internal; site needs its own | site `/llms.txt`       |
| `README.md`, `AGENT.md`, `AGENTS.md`, `CLAUDE.md` (root)       | Workspace                         | maintainer | internal                     |                        |
| `docs/agent-support/**`, `docs/agents/**`, `docs/discovery/**` | Process, research                 | maintainer | internal                     |                        |

### `libs/table/docs/`

| File                                                                                                     | Topic                                                               | Verdict  | Target / note                                    |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- | -------- | ------------------------------------------------ |
| `README.md`, `overview.md`, `status.md`, `ticket.md`                                                     | Doc map, architecture, status                                       | internal | `status.md` can seed a roadmap table             |
| `0-product/{expansion,filtering,grouping,row-editing,selection,sorting,tree}.md`                         | User stories                                                        | internal | writer source for recipes                        |
| `0-product/performance.md`                                                                               | Requirement, no measured budgets                                    | internal | publish only with real numbers                   |
| `1-state/features/{sorting,filtering,selection,expansion,tree,grouping,row-editing}.md`                  | Specs of shipped features                                           | internal | guide supersedes; check for extra edge cases     |
| `1-state/features/{pagination,column-sizing,column-pinning,infinite-scroll,drag-drop,virtual-scroll}.md` | Not built (`status.md`)                                             | internal | at most one "Not provided" list                  |
| `1-state/feature-authoring.md`                                                                           | Writing a feature                                                   | rewrite  | `/extending/custom-features` (deeper than guide) |
| `1-state/row-mutations.md`                                                                               | `insertRow`, `removeRow`, `patchRow`                                | rewrite  | `/core/writing-rows`                             |
| `1-state/columns.md`                                                                                     | Core column config                                                  | internal | guide supersedes                                 |
| `1-state/{architecture,prd,state-persistence}.md`                                                        | Design, unbuilt persistence                                         | internal |                                                  |
| `2-columns/reference/column-metadata.md`                                                                 | Metadata                                                            | rewrite  | `/core/columns`                                  |
| `2-columns/architecture.md`, other `reference/*`                                                         | Proposed or rejected designs                                        | internal |                                                  |
| `3-ui/cross-cutting/accessibility.md`                                                                    | ARIA rules, parts unbuilt                                           | rewrite  | `/guides/accessibility`                          |
| `3-ui/cross-cutting/styling-tokens.md`                                                                   | `data-*` and CSS variables; example uses the unbuilt `ngpTableSort` | rewrite  | `/guides/styling`                                |
| `3-ui/directives/core.md`                                                                                | Core directives, keyboard                                           | rewrite  | `/guides/accessibility`                          |
| `3-ui/directives/{tree,expansion,row-animation}.md`                                                      | Shipped directives                                                  | rewrite  | matching feature page                            |
| `3-ui/directives/{selection,sort,columns,grouping,resizing,drag-drop}.md`                                | Unbuilt directives (`status.md`)                                    | internal |                                                  |
| `3-ui/cross-cutting/virtual-scroll.md`, `3-ui/architecture.md`, `3-ui/stories.md`                        | Design, story conventions                                           | internal |                                                  |
| `adr/**` (32 on main)                                                                                    | Decisions                                                           | internal | 0026, 0029, 0030 feed styling and a11y pages     |
| `decisions/**` (7), `agents/**`, `tooling/**`                                                            | History, process                                                    | internal |                                                  |
| `**/work/**`                                                                                             | Work folders                                                        | internal |                                                  |

## 3. Missing topics

Checked against `guide/*.md` and the package README.

| Topic                                          | State                    | Evidence                                                                                                                                                                       |
| ---------------------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Installation, peer dependencies                | covered                  | `README.md` Install; `guide/getting-started.md`                                                                                                                                |
| Quick start                                    | covered                  | `README.md` Quick start; `examples/minimal-table.example.ts`                                                                                                                   |
| Migration from TanStack                        | name map only            | `guide/mistakes.md` "TanStack Table names"                                                                                                                                     |
| Version upgrade / migration                    | missing                  | `CHANGELOG.md` has one Unreleased entry; needed at the rename and row-schema merge                                                                                             |
| Styling                                        | missing page             | only `--ngp-table-row-depth` (`guide/tree.md`) and animation CSS (`README.md`); `data-row-kind`, `data-depth`, `data-disabled` are set in directives but absent from the guide |
| Accessibility                                  | missing page             | `README.md` "Grid semantics included" only                                                                                                                                     |
| Keyboard reference                             | missing                  | `directives/keyboard-nav.ts` handles arrows, Home, End, PageUp/Down, Ctrl variants; guide has no key table                                                                     |
| Server data (load, loading, error, empty)      | partial                  | server sort and filter sections exist; no end-to-end recipe, no loading or empty state text                                                                                    |
| Pagination                                     | recipe only              | `guide/custom-feature.md`                                                                                                                                                      |
| `<div>` grid host                              | missing how-to           | selectors only                                                                                                                                                                 |
| RTL                                            | missing                  | `keyboard-nav.ts:192-193` swaps arrow keys; not documented                                                                                                                     |
| SSR, zoneless, browser support                 | missing                  | no mention in guide or README; support itself unverified                                                                                                                       |
| Performance / large data                       | one line                 | "not virtualized" in `guide/getting-started.md`                                                                                                                                |
| State persistence                              | missing, feature unbuilt | `docs/1-state/state-persistence.md`                                                                                                                                            |
| Testing a table                                | missing                  | no guide page                                                                                                                                                                  |
| Recipes (row actions, export, dynamic columns) | missing                  | no guide page                                                                                                                                                                  |
| Animation                                      | partial                  | `README.md` only; not in any guide page except the selector row                                                                                                                |

## 4. Navigation

### Today

`origin/main`: Overview; "0. Getting Started" (introduction); "1. State Layer" (sorting). Working tree adds `/features/row-editing`. "State Layer" is an internal architecture name (`libs/table/docs/README.md`).

### Proposed

```
/overview
Getting started
  /getting-started/introduction
  /getting-started/installation
  /getting-started/quick-start
Core
  /core/table                 createTable, TableStore
  /core/columns               createColumns, schema, metadata, column writes
  /core/rows-and-rendering    render rows, directives, div grid
  /core/writing-rows          insertRow, removeRow, patchRow
Features
  /features/sorting
  /features/filtering
  /features/selection
  /features/detail-panel
  /features/tree
  /features/grouping
  /features/row-editing       includes /forms
  /features/optimistic-updates
  /features/computed-values
  /features/row-animation
Guides
  /guides/styling
  /guides/accessibility       keyboard table included
  /guides/server-data
  /guides/pagination
  /guides/common-mistakes     includes compatibility table
  /guides/from-tanstack
Extending
  /extending/custom-features
API reference
  one page per area above, generated from api.json
Examples
Resources
  /resources/ai-agents
  /resources/changelog
  /resources/glossary
```

With `feat/297-row-schema` add `/core/row-schema` (`withRowSchema`, rule keys, `selectable`, `expandable`).

Changes from `nav.yml`: `/state-layer/sorting` moves to `/features/sorting`; number prefixes dropped; the Core, Guides, Extending, API and Resources groups are new. Site specs for API Reference and Examples Gallery already exist (`apps/site/docs/design-handoff/specs/pages/`); reconciling URLs with `Content Model.md` belongs to steps 4 and 5.

## Unverified

- Whether `@ngp/table` is published on npm.
- Accuracy of guide text and JSDoc against behaviour. `docs/agent-support/plan.md` mentions 12 earlier prose/code mismatches.
- Status of specs inside `libs/table/docs` beyond their frontmatter and `status.md`.
- SSR and browser support.

## Gaps

- Site content is separate from `libs/table/guide/` (`apps/site/content/`, 3-4 pages); no generator link between them. Blocks: content plan, single source.
- 122 of 182 exports have partial or no JSDoc (table above); 40 `api.json` summaries empty. Blocks: generated API reference.
- No styling, accessibility or keyboard page (section 3). Blocks: those nav entries.
- `aria-sort` ownership conflicts: ADR-0029 says directives set it; `guide/sorting.md` says you set it, and no sort directive is exported. Same for `aria-selected` (`README.md`). Blocks: accessibility page wording.
- Live-region announcements are decided but not built (`3-ui/cross-cutting/accessibility.md`, "aria-live"). Blocks: a11y claims.
- `RenderNode` is exported (`index.ts`) but its JSDoc says it is never exported (`engine/render-stages.ts:8`). Blocks: API page for `/extending`.
- Rename branch changes package name, selectors and CSS names. Blocks: writing any page with code before the merge order is decided (step 1).
- Row-schema branch has no guide pages and renames `visible`. Blocks: `/core/columns` final text.
- This checkout lacks `guide/` and `package.json`. Blocks: site work that reads them until rebased.
