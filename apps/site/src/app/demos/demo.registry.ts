import type { Type } from '@angular/core';

/**
 * Every live demo a `::demo <feature>/<recipe>` block can mount, loaded on demand. The key is the
 * demo's folder under `src/app/demos/`; the generator reads that folder for the Source tab, so a
 * demo added here needs its folder and nothing else.
 */
export const DEMO_LOADERS: ReadonlyMap<string, () => Promise<Type<unknown>>> = new Map([
  [
    'row-editing/live-table',
    () => import('./row-editing/live-table/live-table.demo').then((m) => m.RowEditingLiveTableDemo),
  ],
]);
