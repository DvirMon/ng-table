import type { Type } from '@angular/core';

/**
 * Every live demo a `::demo <feature>/<recipe>` block can mount, loaded on demand. The key is the
 * demo's folder under `src/app/demos/`; the generator reads that folder for the Source tab, so a
 * demo added here needs its folder and nothing else.
 */
export const DEMO_LOADERS: ReadonlyMap<string, () => Promise<Type<unknown>>> = new Map([
  [
    'sorting/basic-table',
    () => import('./sorting/basic-table/basic-table.demo').then((m) => m.SortingBasicTableDemo),
  ],
  [
    'sorting/multi-column-sort',
    () =>
      import('./sorting/multi-column-sort/multi-column-sort.demo').then(
        (m) => m.SortingMultiColumnSortDemo,
      ),
  ],
  [
    'sorting/place-empty-values',
    () =>
      import('./sorting/place-empty-values/place-empty-values.demo').then(
        (m) => m.SortingPlaceEmptyValuesDemo,
      ),
  ],
  [
    'sorting/custom-comparator',
    () =>
      import('./sorting/custom-comparator/custom-comparator.demo').then(
        (m) => m.SortingCustomComparatorDemo,
      ),
  ],
  [
    'sorting/server-side-sorting',
    () =>
      import('./sorting/server-side-sorting/server-side-sorting.demo').then(
        (m) => m.SortingServerSideSortingDemo,
      ),
  ],
  [
    'row-editing/live-table',
    () => import('./row-editing/live-table/live-table.demo').then((m) => m.RowEditingLiveTableDemo),
  ],
]);
