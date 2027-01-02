export interface ForeignName {
  /** Spelling in TanStack Table or AG Grid. */
  name: string;
  /** What to do here, in one line. */
  use: string;
  /** API symbols that replace it. */
  symbols: string[];
}

const alias = (name: string, use: string, ...symbols: string[]): ForeignName => ({
  name,
  use,
  symbols,
});

/** Names an agent is likely to carry over from other table libraries. */
export const FOREIGN_NAMES: readonly ForeignName[] = [
  alias('useReactTable', 'use createTable()', 'createTable'),
  alias('useTable', 'use createTable()', 'createTable'),
  alias('createAngularTable', 'use createTable()', 'createTable'),
  alias('getCoreRowModel', 'nothing to add; read table.renderRows()', 'createTable'),
  alias('getRowModel', 'read table.renderRows()', 'createTable'),
  alias('getRowId', 'use the trackBy config of createTable()', 'createTable'),
  alias('getSortedRowModel', 'add withSorting()', 'withSorting'),
  alias('manualSorting', 'use withSorting({ manual })', 'withSorting'),
  alias('onSortingChange', 'subscribe to table.sortChanged', 'withSorting'),
  alias('getFilteredRowModel', 'add withFiltering({ schema })', 'withFiltering'),
  alias('filterFns', 'declare rules in the withFiltering() schema', 'withFiltering'),
  alias('getGroupedRowModel', 'add withGrouping()', 'withGrouping'),
  alias('aggregationFn', 'use aggregate()', 'aggregate'),
  alias('getExpandedRowModel', 'add withTree()', 'withTree'),
  alias('getSubRows', 'use withTree({ parentId }) on flat data', 'withTree'),
  alias('renderSubComponent', 'add withExpansion()', 'withExpansion'),
  alias('accessorKey', 'use createColumns() with col(id)', 'createColumns'),
  alias('accessorFn', 'use col(id, { accessor })', 'createColumns'),
  alias('createColumnHelper', 'use createColumns()', 'createColumns'),
  alias('columnHelper', 'use createColumns()', 'createColumns'),
  alias('flexRender', 'write the cell in your own template', 'createColumns'),
  alias('columnVisibility', 'use toggleColumnHidden', 'toggleColumnHidden'),
  alias('columnOrder', 'use reorderColumns', 'reorderColumns'),
  alias(
    'getPaginationRowModel',
    'pagination is not provided; write a feature',
    'createTableFeature',
  ),
  alias('columnDefs', 'use createColumns()', 'createColumns'),
  alias('defaultColDef', 'use createColumns()', 'createColumns'),
  alias('valueGetter', 'use col(id, { accessor })', 'createColumns'),
  alias('cellRenderer', 'write the cell in your own template', 'createColumns'),
  alias('rowData', 'pass a writable signal to createTable()', 'createTable'),
  alias('gridOptions', 'pass config and features to createTable()', 'createTable'),
  alias('AgGridAngular', 'use createTable() with your own markup', 'createTable'),
  alias('rowSelection', 'add withSelection()', 'withSelection'),
  alias('enableRowSelection', 'use selectable() in the withSelection() schema', 'selectable'),
  alias('getRowCanExpand', 'use expandable() in the tree or expansion schema', 'expandable'),
  alias('rowGroup', 'add withGrouping()', 'withGrouping'),
  alias('treeData', 'add withTree()', 'withTree'),
  alias('masterDetail', 'add withExpansion()', 'withExpansion'),

  // Not in the library under any name. Saying so stops an agent from inventing it.
  ...['pagination', 'paginate', 'paginator', 'withPagination'].map((name) =>
    alias(name, 'pagination is not provided; write a feature', 'createTableFeature'),
  ),
  ...['virtualScroll', 'virtualization', 'virtualized', 'withVirtualScroll'].map((name) =>
    alias(name, 'virtual scrolling is not provided'),
  ),
  ...['pinning', 'columnPinning', 'withColumnPinning'].map((name) =>
    alias(name, 'column pinning is not provided'),
  ),
  ...['resizing', 'columnResizing', 'withColumnResizing'].map((name) =>
    alias(name, 'column resizing is not provided'),
  ),
];

export const MISTAKES_PAGE = 'mistakes';
