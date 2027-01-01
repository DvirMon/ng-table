/**
 * Hand-written data for `generate-catalog.ts`: what the source cannot say by itself.
 *
 * Every name here must be an export of `@ngp/table` or `@ngp/table/forms`; the generator
 * fails otherwise. Every `with*()` export needs an entry in `FEATURE_RELATIONS`.
 */

/** Companion symbols of each feature: its Config and Members types, rules, mutations, directives. */
export const FEATURE_RELATIONS: Record<string, readonly string[]> = {
  withComputed: ['composeFeatures', 'createTableFeature'],
  withExpansion: [
    'WithExpansionConfig',
    'ExpansionMembers',
    'ExpansionChange',
    'ExpansionWriteOptions',
    'NgpTablePanelDirective',
    'NgpTablePanelToggleDirective',
  ],
  withFiltering: [
    'Filters',
    'FilterNode',
    'FilterOptions',
    'FiltersPath',
    'anyOf',
    'contains',
    'equals',
    'filter',
    'hasAny',
    'hasNone',
    'inDateRange',
    'inRange',
    'hasAnyOf',
    'hasNoneOf',
    'isContaining',
    'isEqual',
    'isInDateRange',
    'isInRange',
  ],
  withGrouping: [
    'WithGroupingConfig',
    'GroupingMembers',
    'GroupingLevel',
    'GroupingSchemaFn',
    'GroupingRule',
    'GroupingAsyncRule',
    'GroupingAsyncOpts',
    'GroupAggregateRule',
    'AnyGroupingRule',
    'aggregate',
    'grouping',
    'groupingAsync',
    'groupKey',
    'groupOrder',
    'setGroupLevels',
    'addGroupLevel',
    'removeGroupLevel',
    'reorderGroupLevels',
  ],
  withOptimistic: [
    'OptimisticMembers',
    'EditingState',
    'EditingUpdater',
    'EditingUpdaterContext',
    'PendingOp',
    'RowRestorePoint',
    'RowSnapshot',
    'SnapshotMap',
    'PatchEditOptions',
    'captureEdit',
    'releaseEdit',
    'revertEdit',
    'discardEdit',
    'removeEdit',
    'patchEdit',
    'swapRowId',
  ],
  withRowEdit: [
    'WithRowEditConfig',
    'RowEditMembers',
    'BeginEditOptions',
    'beginEdit',
    'createRow',
    'endEdit',
    'clearEdit',
    'NgpTableRowFieldDirective',
    'NgpTableRowFieldContext',
  ],
  withSelection: [
    'WithSelectionConfig',
    'SelectionMembers',
    'SelectionChange',
    'SelectionWriteOptions',
    'selectAllIds',
  ],
  withSorting: [
    'SortingHandle',
    'SortingPath',
    'SortingSchemaFn',
    'SortNullsOpts',
    'SortableOpts',
    'sortNulls',
    'sortFn',
    'sortable',
    'sortingSchema',
  ],
  withTree: [
    'WithTreeConfig',
    'TreeMembers',
    'TreeWriteOptions',
    'ExpansionChange',
    'ParentLink',
    'NgpTableTreeRowDirective',
    'NgpTableTreeToggleDirective',
  ],
};

/**
 * Readable signatures for exports typed by generated per-arity overloads: the general form
 * replaces the 15 signatures.
 */
export const GENERAL_SIGNATURES: Record<string, string> = {
  createTable: [
    'createTable<TRow, TCols extends readonly ColumnDecl<TRow, string, unknown>[]>(',
    '  data: TableDataInput<TRow>,',
    '  config: TableConfig<TRow, TCols>,',
    '  ...features: Feature[] // 0 to 15, applied left to right',
    '): TableStore<TRow, ColumnValues<TRow, TCols>> & <members added by each feature>',
  ].join('\n'),
  composeFeatures: [
    'composeFeatures<In extends Shape>(',
    '  ...features: Feature[] // 1 to 15, applied left to right',
    '): Feature<In, <members added by each feature>>',
  ].join('\n'),
};
